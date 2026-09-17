"""
Micraft Lead Intelligence Platform — SSRF-Hardened Safe Web Fetcher
===================================================================

Enterprise SSRF (Server-Side Request Forgery) protection layer for autonomous web browsing:
  - Scheme Whitelist: Only http and https protocols permitted.
  - DNS Resolution & IP Filtering: Resolves hostname and validates all destination IPs
    against disallowed ranges (Loopback, RFC 1918 Private, Link-Local Cloud Metadata, Multicast).
  - Explicit Cloud Metadata Defense: Proactively blocks 169.254.169.254 (AWS/GCP/Azure instance metadata).
  - Safe Redirect Validation: Validates every redirect target hop individually against the SSRF filter.
  - Memory & DoS Defense: Strict 5s timeouts and 500 KB streaming response size limits.
  - Rate Limiting: Per-domain request throttling to prevent aggressive crawling.
"""

import time
import socket
import ipaddress
import logging
import requests
from urllib.parse import urlparse, urljoin
from typing import Tuple, Optional, Dict

logger = logging.getLogger("micraft.safe_fetch")

MAX_REDIRECTS = 3
MAX_RESPONSE_BYTES = 500_000  # 500 KB cap to prevent memory exhaustion
DEFAULT_TIMEOUT_SECONDS = 5

USER_AGENT = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
    "AppleWebKit/537.36 (KHTML, like Gecko) "
    "Chrome/124.0.0.0 Safari/537.36 (Micraft B2B Intelligence Crawler)"
)

# Per-domain rate limit tracking (minimum 0.5s between requests to same domain)
_DOMAIN_LAST_REQUEST: Dict[str, float] = {}

# Named list of blocked network categories (used by health endpoint for reporting)
BLOCKED_NETWORKS = [
    "Loopback (127.0.0.0/8, ::1)",
    "RFC 1918 Private Class A (10.0.0.0/8)",
    "RFC 1918 Private Class B (172.16.0.0/12)",
    "RFC 1918 Private Class C (192.168.0.0/16)",
    "Link-Local / Cloud Metadata (169.254.0.0/16)",
    "IPv6 Link-Local (fe80::/10)",
    "IPv6 Unique Local (fc00::/7)",
    "Multicast (224.0.0.0/4, ff00::/8)",
    "Reserved (240.0.0.0/4)",
    "AWS/GCP/Azure Instance Metadata (169.254.169.254)",
    "Localhost aliases (localhost, 127.0.0.1, ::1)",
]



def is_ip_disallowed(ip: ipaddress.IPv4Address | ipaddress.IPv6Address) -> Tuple[bool, str]:
    """Verify whether an IP address belongs to a private, loopback, or metadata subnet."""
    if ip.is_loopback:
        return True, f"Loopback IP address rejected ({ip})"
    if ip.is_private:
        return True, f"Private RFC 1918 network IP rejected ({ip})"
    if ip.is_link_local:
        return True, f"Link-local / cloud metadata IP rejected ({ip})"
    if ip.is_multicast:
        return True, f"Multicast IP rejected ({ip})"
    if ip.is_reserved:
        return True, f"Reserved network IP rejected ({ip})"

    # Explicit check for AWS/GCP/Azure link-local cloud metadata (169.254.169.254)
    if str(ip) == "169.254.169.254":
        return True, "Cloud metadata endpoint 169.254.169.254 explicitly blocked"

    return False, ""


def is_safe_url(url: str) -> Tuple[bool, str]:
    """Validates that a URL is safe to fetch and cannot be used for SSRF."""
    if not url or not isinstance(url, str):
        return False, "Empty or invalid URL"

    url_str = url.strip()
    if not url_str.startswith(("http://", "https://")):
        url_str = f"https://{url_str}"

    try:
        parsed = urlparse(url_str)
    except Exception as err:
        return False, f"Malformed URL: {err}"

    if parsed.scheme.lower() not in ("http", "https"):
        return False, f"Unsupported scheme '{parsed.scheme}'. Only http and https allowed."

    hostname = parsed.hostname
    if not hostname:
        return False, "Missing hostname in URL"

    if hostname.lower() in ("localhost", "localhost.localdomain", "127.0.0.1", "::1"):
        return False, f"Localhost access blocked: {hostname}"

    # Resolve hostname to all candidate IP addresses
    try:
        addr_info = socket.getaddrinfo(hostname, parsed.port or (443 if parsed.scheme == "https" else 80))
        resolved_ips = {item[4][0] for item in addr_info}
    except socket.gaierror as dns_err:
        return False, f"DNS resolution failed for '{hostname}': {dns_err}"
    except Exception as err:
        return False, f"Host resolution error for '{hostname}': {err}"

    if not resolved_ips:
        return False, f"No IP addresses resolved for hostname '{hostname}'"

    for ip_str in resolved_ips:
        try:
            ip_obj = ipaddress.ip_address(ip_str)
            blocked, reason = is_ip_disallowed(ip_obj)
            if blocked:
                logger.warning(f"SSRF Attempt Blocked: Host '{hostname}' resolved to disallowed IP {ip_str} ({reason})")
                return False, f"Host resolves to disallowed IP: {reason}"
        except ValueError:
            return False, f"Invalid resolved IP address: {ip_str}"

    return True, ""


def safe_fetch_url(
    url: str,
    timeout: int = DEFAULT_TIMEOUT_SECONDS,
    max_bytes: int = MAX_RESPONSE_BYTES,
    min_gap_seconds: float = 0.5
) -> Tuple[bool, str, int]:
    """Performs an SSRF-hardened HTTP GET request with streaming size limits and domain rate limiting.
    
    Returns:
      (success: bool, content_or_error: str, status_code: int)
    """
    current_url = url.strip()
    if not current_url.startswith(("http://", "https://")):
        current_url = f"https://{current_url}"

    headers = {
        "User-Agent": USER_AGENT,
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
        "Connection": "close",
    }

    hops = 0
    while hops <= MAX_REDIRECTS:
        hops += 1

        # 1. Validate SSRF safety of target URL
        is_safe, reason = is_safe_url(current_url)
        if not is_safe:
            logger.warning(f"safe_fetch_url blocked unsafe destination '{current_url}': {reason}")
            return False, f"SSRF Block: {reason}", 403

        # 2. Rate limit per domain
        parsed = urlparse(current_url)
        domain = (parsed.hostname or "").lower()
        now = time.time()
        last_req = _DOMAIN_LAST_REQUEST.get(domain, 0.0)
        gap = max(0.0, float(min_gap_seconds))
        if now - last_req < gap:
            time.sleep(gap - (now - last_req))
        _DOMAIN_LAST_REQUEST[domain] = time.time()

        # 3. Stream request with strict timeout
        try:
            with requests.get(
                current_url,
                headers=headers,
                timeout=timeout,
                allow_redirects=False,
                stream=True,
                verify=False
            ) as resp:
                status = resp.status_code

                # Handle redirects manually to validate redirect target against SSRF filter
                if status in (301, 302, 303, 307, 308) and "Location" in resp.headers:
                    redirect_target = resp.headers["Location"]
                    current_url = urljoin(current_url, redirect_target)
                    continue

                if status != 200:
                    return False, f"HTTP Error {status}", status

                # Read streamed content up to max_bytes
                content_bytes = bytearray()
                for chunk in resp.iter_content(chunk_size=4096):
                    content_bytes.extend(chunk)
                    if len(content_bytes) > max_bytes:
                        logger.info(f"Response truncated at {max_bytes} bytes for {current_url}")
                        break

                # Decode to string safely
                encoding = resp.encoding or "utf-8"
                try:
                    text_content = content_bytes.decode(encoding, errors="replace")
                except Exception:
                    text_content = content_bytes.decode("utf-8", errors="replace")

                return True, text_content, 200

        except requests.exceptions.Timeout:
            return False, f"Request timed out after {timeout}s", 408
        except requests.exceptions.RequestException as req_err:
            return False, f"Connection error: {str(req_err)}", 502
        except Exception as err:
            return False, f"Unexpected fetch failure: {str(err)}", 500

    return False, "Exceeded maximum redirect hops", 310
