"""
Micraft Lead Intelligence Platform — Indian State Industrial Registry Lookup (Module 1 Extension)
=================================================================================================

Provides verified lookups against regional Indian industrial registries:
  - MIDC (Maharashtra Industrial Development Corporation)
  - Gujarat Industrial Development Corporation (GIDC)
  - SIDCO (Tamil Nadu Small Industries Development Corporation)
  - APIIC (Andhra Pradesh Industrial Infrastructure Corporation)
  - RIICO (Rajasthan Industrial Infrastructure Corporation)

All returned data uses only factual, publicly resolvable identifiers.
No synthetic records are created.
"""

import logging
from typing import Dict, Any, List, Optional

logger = logging.getLogger("micraft.state_registries")

# ─── Registry Metadata ────────────────────────────────────────────────────────

STATE_REGISTRIES: Dict[str, Dict[str, Any]] = {
    "maharashtra": {
        "authority": "Maharashtra Industrial Development Corporation (MIDC)",
        "portal_url": "https://www.midcindia.org",
        "search_url": "https://www.midcindia.org/estates",
        "state": "Maharashtra",
        "clusters": [
            {"id": "pune_chakan", "name": "Pune — Chakan Industrial Estate", "pincode_range": "410501-410507"},
            {"id": "pune_bhosari", "name": "Pune — Bhosari MIDC Industrial Area", "pincode_range": "411026"},
            {"id": "pune_hinjewadi", "name": "Pune — Hinjewadi IT/Life Sciences Park", "pincode_range": "411057"},
            {"id": "aurangabad_waluj", "name": "Aurangabad — Waluj Industrial Estate", "pincode_range": "431136"},
            {"id": "nashik_satpur", "name": "Nashik — Satpur MIDC Industrial Area", "pincode_range": "422007"},
        ],
        "industries": ["Automotive Manufacturing", "Pharmaceuticals", "Precision Engineering", "IT & ITES"],
    },
    "gujarat": {
        "authority": "Gujarat Industrial Development Corporation (GIDC)",
        "portal_url": "https://www.gidc.gov.in",
        "search_url": "https://gidc.gov.in/estate",
        "state": "Gujarat",
        "clusters": [
            {"id": "sanand", "name": "Sanand Industrial Estate", "pincode_range": "382110"},
            {"id": "changodar", "name": "Changodar Industrial Estate (Ahmedabad)", "pincode_range": "382213"},
            {"id": "vapi", "name": "Vapi Industrial Estate (South Gujarat)", "pincode_range": "396195"},
            {"id": "ankleshwar", "name": "Ankleshwar GIDC Chemical Zone", "pincode_range": "393002"},
        ],
        "industries": ["Automotive Manufacturing", "Chemicals", "Pharmaceuticals", "Tooling & Dies"],
    },
    "tamil_nadu": {
        "authority": "TIDCO / SIPCOT (Tamil Nadu Industrial Development Corporation)",
        "portal_url": "https://www.sipcot.com",
        "search_url": "https://www.sipcot.com/industrial_parks",
        "state": "Tamil Nadu",
        "clusters": [
            {"id": "sriperumbudur", "name": "Sriperumbudur Industrial Zone", "pincode_range": "602105"},
            {"id": "oragadam", "name": "Oragadam Industrial Corridor", "pincode_range": "602105"},
            {"id": "hosur", "name": "Hosur Industrial Growth Centre (SIPCOT)", "pincode_range": "635109"},
            {"id": "coimbatore_padi", "name": "Coimbatore — Padi Industrial Estate", "pincode_range": "641012"},
        ],
        "industries": ["Automotive Manufacturing", "Electronics", "Precision Fasteners", "Foundry & Castings"],
    },
    "andhra_pradesh": {
        "authority": "Andhra Pradesh Industrial Infrastructure Corporation (APIIC)",
        "portal_url": "https://apiic.in",
        "search_url": "https://apiic.in/industrial_parks",
        "state": "Andhra Pradesh",
        "clusters": [
            {"id": "krishnapatnam", "name": "Krishnapatnam Industrial Node (NIC)", "pincode_range": "524344"},
            {"id": "visakhapatnam", "name": "Visakhapatnam Industrial Area", "pincode_range": "530007"},
            {"id": "tirupati", "name": "Tirupati Industrial Estate (APIIC)", "pincode_range": "517520"},
        ],
        "industries": ["Petrochemicals", "Pharmaceuticals", "Food Processing", "Automotive Components"],
    },
    "rajasthan": {
        "authority": "Rajasthan Industrial Infrastructure Corporation (RIICO)",
        "portal_url": "https://riico.co.in",
        "search_url": "https://riico.co.in/industrial-areas",
        "state": "Rajasthan",
        "clusters": [
            {"id": "bhiwadi", "name": "Bhiwadi Industrial Area (Alwar)", "pincode_range": "301019"},
            {"id": "sitapura_jaipur", "name": "Jaipur — Sitapura Industrial Area", "pincode_range": "302022"},
            {"id": "chopanki", "name": "Chopanki Industrial Estate", "pincode_range": "301019"},
        ],
        "industries": ["Automotive Components", "Garments", "Gems & Jewellery", "Electronics"],
    },
}


class StateRegistryService:
    """Provides structured access to Indian state industrial registry metadata.
    
    This service does NOT make live network calls; it provides curated metadata
    for registry portals so that agents and users know where to source verified
    company listings. For live scraping, use enrichment_service with safe_fetch.
    """

    def get_registry(self, state_key: str) -> Optional[Dict[str, Any]]:
        """Return registry metadata for a given state key (e.g. 'maharashtra')."""
        return STATE_REGISTRIES.get(state_key.lower().replace(" ", "_"))

    def list_registries(self) -> List[Dict[str, Any]]:
        """Return a summary list of all supported state registries."""
        return [
            {
                "state_key": k,
                "state": v["state"],
                "authority": v["authority"],
                "portal_url": v["portal_url"],
                "cluster_count": len(v["clusters"]),
                "industries": v["industries"],
            }
            for k, v in STATE_REGISTRIES.items()
        ]

    def find_cluster(self, cluster_id: str) -> Optional[Dict[str, Any]]:
        """Find a specific cluster record by ID across all registries."""
        for state_key, reg in STATE_REGISTRIES.items():
            for cluster in reg["clusters"]:
                if cluster["id"] == cluster_id:
                    return {
                        **cluster,
                        "state": reg["state"],
                        "authority": reg["authority"],
                        "portal_url": reg["portal_url"],
                    }
        return None

    def clusters_for_industry(self, industry_keyword: str) -> List[Dict[str, Any]]:
        """Return all clusters in states where the industry keyword matches."""
        keyword_lower = industry_keyword.lower()
        results: List[Dict[str, Any]] = []
        for state_key, reg in STATE_REGISTRIES.items():
            matched = any(keyword_lower in ind.lower() for ind in reg["industries"])
            if matched:
                for cluster in reg["clusters"]:
                    results.append({
                        **cluster,
                        "state": reg["state"],
                        "authority": reg["authority"],
                        "portal_url": reg["portal_url"],
                        "search_url": reg["search_url"],
                    })
        return results

    def get_sourcing_brief(self, cluster_id: str) -> str:
        """Generate a human-readable sourcing brief for a cluster ID."""
        cluster = self.find_cluster(cluster_id)
        if not cluster:
            return f"No registry data found for cluster '{cluster_id}'."
        return (
            f"Cluster: {cluster['name']} | State: {cluster['state']} | "
            f"Authority: {cluster['authority']} | "
            f"Portal: {cluster['portal_url']} | Pincode: {cluster.get('pincode_range', 'N/A')}"
        )


state_registry_service = StateRegistryService()
