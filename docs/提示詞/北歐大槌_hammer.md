# 北歐大槌（`hammer`）完整提示詞

> 由 `tools/build_prompts.py` 從美術風格指南自動產生，請不要直接修改這個檔案。
> 每段都已經組好（動作＋角色描述＋共用風格），按右上角複製按鈕直接貼給 Gemini。
> 除了設定圖以外，每張都要附上這隻角色的設定圖；設定圖本身附男刀的立繪當畫風參考。

## 角色設定

- 定位：生命流坦克，血量最高（1300），每打一場最大血量 +20（天生技能「百戰大勝利」），主動技能「垂你老母」傷害跟最大血量有關
- 外型：精實的中年男子，紅色長捲髮、濃密的紅色鬍子（北歐感）、臉上有雀斑和笑紋；牛仔吊帶褲裡面穿白色 T 恤、袖子捲起，腳穿工作靴，耳朵夾一枝鉛筆，腰間掛捲尺和一把六角扳手；左手拿裝修用的長柄木槌，右手拿一本深藍色的書，封面印著金色的「AKEA」
- 主色：紅（頭髮鬍子）、牛仔藍、白；點綴色：木頭色、深藍（書）、金（字）
- 注意：96 格的戰鬥圖上，書封的字會小到看不清楚，看得出是深藍色的書就好

## 提示詞

### ① 角色設定圖 `hammer_sheet`（附男刀立繪當畫風參考）
```
Character design reference sheet of a new character in three standing poses side by side: front view, side view facing right, back view. Neutral standing pose, the wooden mallet in his left hand and the dark blue book in his right hand. Match the art style and pixel density of the reference image, but this is a different character.
A lean, wiry middle-aged man with long curly red hair and a thick red Nordic beard, freckles and smile lines, wearing denim overalls over a white T-shirt with rolled-up sleeves, brown work boots, a pencil tucked behind his ear, a tape measure and a hex key hanging from his belt. In his left hand a long-handled wooden mallet for home renovation, in his right hand a dark blue book with the word AKEA printed in gold on its cover (the only text in the image). About 4 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ② 立繪 `hammer_portrait`
```
Same character as the reference image. Proud full-body pose for a character select screen: the wooden mallet resting on his shoulder, the dark blue book held open in his other hand like instructions, raised eyebrow and confident smile, slight 3/4 view facing right.
A lean, wiry middle-aged man with long curly red hair and a thick red Nordic beard, freckles and smile lines, wearing denim overalls over a white T-shirt with rolled-up sleeves, brown work boots, a pencil tucked behind his ear, a tape measure and a hex key hanging from his belt. In his left hand a long-handled wooden mallet for home renovation, in his right hand a dark blue book with the word AKEA printed in gold on its cover (the only text in the image). About 4 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ③ 待機 `hammer_idle`
```
Same character as the reference image. Battle-ready idle stance, side view facing right, wooden mallet held ready in his left hand, the dark blue book tucked under his right arm, calm smirk.
A lean, wiry middle-aged man with long curly red hair and a thick red Nordic beard, freckles and smile lines, wearing denim overalls over a white T-shirt with rolled-up sleeves, brown work boots, a pencil tucked behind his ear, a tape measure and a hex key hanging from his belt. In his left hand a long-handled wooden mallet for home renovation, in his right hand a dark blue book with the word AKEA printed in gold on its cover (the only text in the image). About 4 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ④ 攻擊 `hammer_attack`
```
Same character as the reference image. Mid-attack: swinging the long wooden mallet in a wide overhead arc toward the right, a short white pixel swing arc and a few wood chips flying, side view facing right.
A lean, wiry middle-aged man with long curly red hair and a thick red Nordic beard, freckles and smile lines, wearing denim overalls over a white T-shirt with rolled-up sleeves, brown work boots, a pencil tucked behind his ear, a tape measure and a hex key hanging from his belt. In his left hand a long-handled wooden mallet for home renovation, in his right hand a dark blue book with the word AKEA printed in gold on its cover (the only text in the image). About 4 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ⑤ 受傷 `hammer_hurt`
```
Same character as the reference image. Getting hit: knocked backward, beard and hair flying, the book almost dropping, one eye shut, side view facing right.
A lean, wiry middle-aged man with long curly red hair and a thick red Nordic beard, freckles and smile lines, wearing denim overalls over a white T-shirt with rolled-up sleeves, brown work boots, a pencil tucked behind his ear, a tape measure and a hex key hanging from his belt. In his left hand a long-handled wooden mallet for home renovation, in his right hand a dark blue book with the word AKEA printed in gold on its cover (the only text in the image). About 4 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ⑥ 施放技能 `hammer_skill`（主動技能「垂你老母」）
```
Same character as the reference image. Special move "Hammer Down": leaping up and smashing the wooden mallet down toward the right with a huge yellow impact burst and flying wooden planks and screws, the open book glowing blue in his other hand, side view facing right.
A lean, wiry middle-aged man with long curly red hair and a thick red Nordic beard, freckles and smile lines, wearing denim overalls over a white T-shirt with rolled-up sleeves, brown work boots, a pencil tucked behind his ear, a tape measure and a hex key hanging from his belt. In his left hand a long-handled wooden mallet for home renovation, in his right hand a dark blue book with the word AKEA printed in gold on its cover (the only text in the image). About 4 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ⑦ 勝利 `hammer_victory`
```
Same character as the reference image. Victory pose: holding the mallet high above his head and the book in the other hand, laughing loudly, side view facing right.
A lean, wiry middle-aged man with long curly red hair and a thick red Nordic beard, freckles and smile lines, wearing denim overalls over a white T-shirt with rolled-up sleeves, brown work boots, a pencil tucked behind his ear, a tape measure and a hex key hanging from his belt. In his left hand a long-handled wooden mallet for home renovation, in his right hand a dark blue book with the word AKEA printed in gold on its cover (the only text in the image). About 4 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ⑧ 死亡 `hammer_death`
```
Same character as the reference image. Defeated: collapsed on his side on the ground, eyes closed, the wooden mallet and the open dark blue book dropped beside him, head toward the right.
A lean, wiry middle-aged man with long curly red hair and a thick red Nordic beard, freckles and smile lines, wearing denim overalls over a white T-shirt with rolled-up sleeves, brown work boots, a pencil tucked behind his ear, a tape measure and a hex key hanging from his belt. In his left hand a long-handled wooden mallet for home renovation, in his right hand a dark blue book with the word AKEA printed in gold on its cover (the only text in the image). About 4 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ⑨ 天生技能圖示 `hammer_skill_passive`
```
Japanese 16-bit pixel art game skill icon, square, bold readable silhouette, clean 1-pixel dark outline, limited palette, centered, solid flat magenta background (#FF00FF), no text, no border, no frame.
Icon for "Hundred Battle Victory": a wooden mallet crossed with a red heart and a green upward arrow.
```

### ⑨ 主動技能圖示 `hammer_skill_active`
```
Japanese 16-bit pixel art game skill icon, square, bold readable silhouette, clean 1-pixel dark outline, limited palette, centered, solid flat magenta background (#FF00FF), no text, no border, no frame.
Icon for "Hammer Down": a long wooden mallet smashing down with a big yellow impact burst and flying wooden planks.
```
