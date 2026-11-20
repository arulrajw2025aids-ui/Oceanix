import re

globe_path = r'c:\Users\arul8\OneDrive\Documents\Marine-Vessel-Management-System-main\frontend\src\components\OceanGlobe3D.tsx'

with open(globe_path, 'r', encoding='utf-8') as f:
    content = f.read()

# We will just remove the entire animateDiveSequence function
# and initUnderwaterScene and createProceduralFish using regex
content = re.sub(r'function createProceduralFish[\s\S]*?return group;\s*}', '', content)
content = re.sub(r'function initUnderwaterScene\(\) \{[\s\S]*?underwaterGroup\.add\(bubbles\);\s*}', '', content)
content = re.sub(r'function animateDiveSequence\([\s\S]*?diveUIOverlay"\)\?\.classList\.remove\("hidden"\);\s*}', '', content)

# Remove onDepthSliderChange entirely since the slider UI is dead
content = re.sub(r'controlsRef\.current\.onDepthSliderChange = [\s\S]*?updateDiveInfoCard\(\);\s*};', '', content)

# Remove updateDiveInfoCard
content = re.sub(r'function updateDiveInfoCard\(\) \{[\s\S]*?diveSliderText"\)!\.textContent = .*? \+ " m";\s*}', '', content)

with open(globe_path, 'w', encoding='utf-8') as f:
    f.write(content)
print("Cleaned up old dive logic.")
