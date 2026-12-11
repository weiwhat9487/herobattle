# 富胖達（`panda`）完整提示詞

> 由 `tools/build_prompts.py` 從美術風格指南自動產生，請不要直接修改這個檔案。
> 每段都已經組好（動作＋角色描述＋共用風格），按右上角複製按鈕直接貼給 Gemini。
> 除了設定圖以外，每張都要附上這隻角色的設定圖；設定圖本身附男刀的立繪當畫風參考。

## 角色設定

- 定位：回復流坦克，血量最高（1250），被打時有機率回血（天生技能「你打我回」）；主動技能「壯漢互懟」是一邊回血一邊用竹子重擊
- 外型：毛髮蓬鬆的大肚熊貓人，圓滾滾的身材、超大肚子、慵懶憨厚的笑臉；穿紅色金邊的中式短背心（敞開露出肚子）、寬鬆黑褲、草繩腰帶、赤腳；武器是一根又粗又長的綠竹子
- 主色：黑、白、竹綠；點綴色：紅、金（背心）
- 身材比人類角色寬很多，後製時會讓他的身高跟其他角色差不多、但看起來更壯

## 提示詞

### ① 角色設定圖 `panda_sheet.png`（附男刀立繪當畫風參考）
```
Character design reference sheet of a new character in three standing poses side by side: front view, side view facing right, back view. Neutral standing pose, bamboo pole resting on his shoulder. Match the art style, pixel density and body proportions of the reference image, but this is a different character.
A big fluffy panda man: a chubby round humanoid giant panda with extra fluffy black and white fur, a huge round belly, a sleepy friendly smile, wearing a short open red Chinese-style vest with gold trim, loose black pants tied with a straw rope belt, bare paws, wielding a huge thick green bamboo pole as a club, about 3.5 heads tall and much wider and heavier than a normal person.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ② 立繪 `panda_portrait.png`
```
Same character as the reference image. Friendly full-body pose for a character select screen: the bamboo pole resting across his shoulders with both paws hooked over it, chewing a bamboo leaf, big belly out, happy smile, slight 3/4 view facing right.
A big fluffy panda man: a chubby round humanoid giant panda with extra fluffy black and white fur, a huge round belly, a sleepy friendly smile, wearing a short open red Chinese-style vest with gold trim, loose black pants tied with a straw rope belt, bare paws, wielding a huge thick green bamboo pole as a club, about 3.5 heads tall and much wider and heavier than a normal person.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ③ 待機 `panda_idle.png`
```
Same character as the reference image. Battle-ready idle stance, side view facing right, feet planted wide, bamboo pole held diagonally in both paws, belly forward, relaxed half-smile.
A big fluffy panda man: a chubby round humanoid giant panda with extra fluffy black and white fur, a huge round belly, a sleepy friendly smile, wearing a short open red Chinese-style vest with gold trim, loose black pants tied with a straw rope belt, bare paws, wielding a huge thick green bamboo pole as a club, about 3.5 heads tall and much wider and heavier than a normal person.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ④ 攻擊 `panda_attack.png`
```
Same character as the reference image. Mid-attack: swinging the huge bamboo pole in a wide horizontal smash toward the right, belly jiggling, a short white pixel swing arc in front of the bamboo, side view facing right.
A big fluffy panda man: a chubby round humanoid giant panda with extra fluffy black and white fur, a huge round belly, a sleepy friendly smile, wearing a short open red Chinese-style vest with gold trim, loose black pants tied with a straw rope belt, bare paws, wielding a huge thick green bamboo pole as a club, about 3.5 heads tall and much wider and heavier than a normal person.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ⑤ 受傷 `panda_hurt.png`
```
Same character as the reference image. Getting hit: rocking backward, belly wobbling, eyes squeezed shut, a few tufts of fur flying off, side view facing right.
A big fluffy panda man: a chubby round humanoid giant panda with extra fluffy black and white fur, a huge round belly, a sleepy friendly smile, wearing a short open red Chinese-style vest with gold trim, loose black pants tied with a straw rope belt, bare paws, wielding a huge thick green bamboo pole as a club, about 3.5 heads tall and much wider and heavier than a normal person.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ⑥ 施放技能 `panda_skill.png`（主動技能「壯漢互懟」）
```
Same character as the reference image. Special move "Tough Guy Smackdown": slamming the bamboo pole down toward the right with a big yellow and white impact burst, while glowing green healing sparkles and small green plus signs float up around his body, side view facing right.
A big fluffy panda man: a chubby round humanoid giant panda with extra fluffy black and white fur, a huge round belly, a sleepy friendly smile, wearing a short open red Chinese-style vest with gold trim, loose black pants tied with a straw rope belt, bare paws, wielding a huge thick green bamboo pole as a club, about 3.5 heads tall and much wider and heavier than a normal person.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ⑦ 勝利 `panda_victory.png`
```
Same character as the reference image. Victory pose: patting his big belly with one paw and raising the bamboo pole high with the other, laughing happily, side view facing right.
A big fluffy panda man: a chubby round humanoid giant panda with extra fluffy black and white fur, a huge round belly, a sleepy friendly smile, wearing a short open red Chinese-style vest with gold trim, loose black pants tied with a straw rope belt, bare paws, wielding a huge thick green bamboo pole as a club, about 3.5 heads tall and much wider and heavier than a normal person.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ⑧ 死亡 `panda_death.png`
```
Same character as the reference image. Defeated: lying flat on his back on the ground like a sleeping panda, belly up, swirly dizzy eyes, the bamboo pole dropped beside him, head toward the right.
A big fluffy panda man: a chubby round humanoid giant panda with extra fluffy black and white fur, a huge round belly, a sleepy friendly smile, wearing a short open red Chinese-style vest with gold trim, loose black pants tied with a straw rope belt, bare paws, wielding a huge thick green bamboo pole as a club, about 3.5 heads tall and much wider and heavier than a normal person.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ⑨ 天生技能圖示 `panda_skill_passive`
```
Japanese 16-bit pixel art game skill icon, square, bold readable silhouette, clean 1-pixel dark outline, limited palette, centered, solid flat magenta background (#FF00FF), no text, no border, no frame.
Icon for "You Hit, I Heal": a fluffy black and white panda belly with a bouncing green heart and a small green plus sign.
```

### ⑨ 主動技能圖示 `panda_skill_active`
```
Japanese 16-bit pixel art game skill icon, square, bold readable silhouette, clean 1-pixel dark outline, limited palette, centered, solid flat magenta background (#FF00FF), no text, no border, no frame.
Icon for "Tough Guy Smackdown": a thick green bamboo pole smashing down with a yellow impact burst and a green plus sign.
```
