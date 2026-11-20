import asyncio
import httpx
import json
import os
import logging
import random

logger = logging.getLogger(__name__)

async def connect_gfw_stream():
    """
    Placeholder for a real AIS stream (e.g. AISStream).
    GFW is no longer polled continuously here to avoid 422/403 errors and rate limits.
    Vessel tracking should be requested by the client via /api/gfw/vessels/search
    """
    logger.info("AIS worker stream disabled for GFW.")
    return
