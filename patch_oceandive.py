import os

dive_path = r'c:\Users\arul8\OneDrive\Documents\Marine-Vessel-Management-System-main\frontend\src\components\OceanDive.js'

with open(dive_path, 'r', encoding='utf-8') as f:
    content = f.read()

exit_old = """  exit() {
    if (this.state === 'idle') return;
    this.sea.visible = false; this.globe.visible = true;
    this.scene.background = this.saved.bg; this.scene.fog = this.saved.fog;
    this.camera.position.copy(this.saved.pos); this.camera.quaternion.copy(this.saved.quat);
    this.hud.style.opacity = 0; this.fade.style.opacity = 0;
    this.hud.querySelectorAll('.od-late').forEach(e => e.classList.add('od-hide'));
    this.state = 'idle';
  }"""

exit_new = """  exit() {
    if (this.state === 'idle') return;
    this.sea.visible = false; this.globe.visible = true;
    this.scene.background = this.saved.bg; this.scene.fog = this.saved.fog;
    this.camera.position.copy(this.saved.pos); this.camera.quaternion.copy(this.saved.quat);
    this.hud.style.opacity = 0; this.fade.style.opacity = 0;
    this.hud.querySelectorAll('.od-late').forEach(e => e.classList.add('od-hide'));
    this.state = 'idle';
    if (this.onExit) this.onExit();
  }"""

content = content.replace(exit_old, exit_new)

with open(dive_path, 'w', encoding='utf-8') as f:
    f.write(content)
print("Updated OceanDive.js")
