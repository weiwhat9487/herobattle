# 小法師（`mage`）完整提示詞

> 由 `tools/build_prompts.py` 從美術風格指南自動產生，請不要直接修改這個檔案。
> 每段都已經組好（動作＋角色描述＋共用風格），按右上角複製按鈕直接貼給 Gemini。
> 除了設定圖以外，每張都要附上這隻角色的設定圖；設定圖本身附男刀的立繪當畫風參考。

## 角色設定

- 定位：技能流法師，魔力回復最快（14/秒），每放一次技能下一次更痛（天生技能「基少成痛」），主動技能「炸你老家」是水晶球轟出爆炸
- 外型：Q 版小法師，身高約 2 頭身；莫蘭迪綠（灰綠）高尖魔法帽，帽子本身也有約 2 頭身高、帽尖往下垂、帽緣有一圈灰粉色緞帶和小星星徽章；圓圓大眼、軟軟的米色短髮露在帽緣下；寬大的莫蘭迪綠長袍＋灰米色披肩，長袖蓋住手；雙手捧著一顆會發出灰紫色光的水晶球當武器
- 主色：莫蘭迪綠、灰米色；點綴色：灰粉、灰紫（水晶球光）
- 後製時會以頭的大小統一，所以小法師在畫面上會比其他角色矮一截（Q 版的效果）

## 提示詞

### ① 角色設定圖 `mage_sheet`（附男刀立繪當畫風參考）
```
Character design reference sheet of a new character in three standing poses side by side: front view, side view facing right, back view. Neutral standing pose, crystal ball held in both hands. Match the art style and pixel density of the reference image, but this is a different character.
A tiny chibi wizard kid, only about 2 heads tall: a huge tall pointed wizard hat in muted Morandi sage green that is itself about as tall as his body, with a drooping tip, a dusty pink ribbon band and a small star badge; big round eyes, soft beige hair peeking out under the brim; an oversized Morandi sage green robe with a grayish beige short cape, long sleeves covering his hands; he holds a crystal ball that glows soft lavender as his weapon. Muted Morandi color palette.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ② 立繪 `mage_portrait`
```
Same character as the reference image. Cute full-body pose for a character select screen: holding the glowing crystal ball up high with both hands, the hat brim tilted back, proud smile, sparkles around the ball, slight 3/4 view facing right.
A tiny chibi wizard kid, only about 2 heads tall: a huge tall pointed wizard hat in muted Morandi sage green that is itself about as tall as his body, with a drooping tip, a dusty pink ribbon band and a small star badge; big round eyes, soft beige hair peeking out under the brim; an oversized Morandi sage green robe with a grayish beige short cape, long sleeves covering his hands; he holds a crystal ball that glows soft lavender as his weapon. Muted Morandi color palette.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ③ 待機 `mage_idle`
```
Same character as the reference image. Battle-ready idle stance, side view facing right, the crystal ball floating just above his outstretched hands, glowing softly, determined little frown.
A tiny chibi wizard kid, only about 2 heads tall: a huge tall pointed wizard hat in muted Morandi sage green that is itself about as tall as his body, with a drooping tip, a dusty pink ribbon band and a small star badge; big round eyes, soft beige hair peeking out under the brim; an oversized Morandi sage green robe with a grayish beige short cape, long sleeves covering his hands; he holds a crystal ball that glows soft lavender as his weapon. Muted Morandi color palette.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ④ 攻擊 `mage_attack`
```
Same character as the reference image. Mid-attack: thrusting the crystal ball forward to the right, a small lavender magic bolt shooting out of it, robe and hat tip flapping back, side view facing right.
A tiny chibi wizard kid, only about 2 heads tall: a huge tall pointed wizard hat in muted Morandi sage green that is itself about as tall as his body, with a drooping tip, a dusty pink ribbon band and a small star badge; big round eyes, soft beige hair peeking out under the brim; an oversized Morandi sage green robe with a grayish beige short cape, long sleeves covering his hands; he holds a crystal ball that glows soft lavender as his weapon. Muted Morandi color palette.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ⑤ 受傷 `mage_hurt`
```
Same character as the reference image. Getting hit: knocked backward, the big hat sliding over his eyes, the crystal ball wobbling in his hands, side view facing right.
A tiny chibi wizard kid, only about 2 heads tall: a huge tall pointed wizard hat in muted Morandi sage green that is itself about as tall as his body, with a drooping tip, a dusty pink ribbon band and a small star badge; big round eyes, soft beige hair peeking out under the brim; an oversized Morandi sage green robe with a grayish beige short cape, long sleeves covering his hands; he holds a crystal ball that glows soft lavender as his weapon. Muted Morandi color palette.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ⑥ 施放技能 `mage_skill`（主動技能「炸你老家」）
```
Same character as the reference image. Special move "Blow Up Your Home": holding the crystal ball forward as it blasts a big orange and lavender pixel explosion toward the right, his hat blown back by the shockwave, side view facing right.
A tiny chibi wizard kid, only about 2 heads tall: a huge tall pointed wizard hat in muted Morandi sage green that is itself about as tall as his body, with a drooping tip, a dusty pink ribbon band and a small star badge; big round eyes, soft beige hair peeking out under the brim; an oversized Morandi sage green robe with a grayish beige short cape, long sleeves covering his hands; he holds a crystal ball that glows soft lavender as his weapon. Muted Morandi color palette.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ⑦ 勝利 `mage_victory`
```
Same character as the reference image. Victory pose: jumping in the air holding the crystal ball overhead, hat bouncing, happy closed-eye smile, small stars around him, side view facing right.
A tiny chibi wizard kid, only about 2 heads tall: a huge tall pointed wizard hat in muted Morandi sage green that is itself about as tall as his body, with a drooping tip, a dusty pink ribbon band and a small star badge; big round eyes, soft beige hair peeking out under the brim; an oversized Morandi sage green robe with a grayish beige short cape, long sleeves covering his hands; he holds a crystal ball that glows soft lavender as his weapon. Muted Morandi color palette.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ⑧ 死亡 `mage_death`
```
Same character as the reference image. Defeated: lying face down on the ground, the big hat fallen over his head, the crystal ball rolled away on the ground beside him and dimmed, head toward the right.
A tiny chibi wizard kid, only about 2 heads tall: a huge tall pointed wizard hat in muted Morandi sage green that is itself about as tall as his body, with a drooping tip, a dusty pink ribbon band and a small star badge; big round eyes, soft beige hair peeking out under the brim; an oversized Morandi sage green robe with a grayish beige short cape, long sleeves covering his hands; he holds a crystal ball that glows soft lavender as his weapon. Muted Morandi color palette.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ⑨ 天生技能圖示 `mage_skill_passive`
```
Japanese 16-bit pixel art game skill icon, square, bold readable silhouette, clean 1-pixel dark outline, limited palette, centered, solid flat magenta background (#FF00FF), no text, no border, no frame.
Icon for "Pain Builds Up": a glowing lavender crystal ball with three stacked orange rings and an upward arrow.
```

### ⑨ 主動技能圖示 `mage_skill_active`
```
Japanese 16-bit pixel art game skill icon, square, bold readable silhouette, clean 1-pixel dark outline, limited palette, centered, solid flat magenta background (#FF00FF), no text, no border, no frame.
Icon for "Blow Up Your Home": a crystal ball bursting into an orange and lavender explosion with a tiny house silhouette flying out.
```
