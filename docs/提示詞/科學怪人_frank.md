# 科學怪人（`frank`）完整提示詞

> 由 `tools/build_prompts.py` 從美術風格指南自動產生，請不要直接修改這個檔案。
> 每段都已經組好（動作＋角色描述＋共用風格），按右上角複製按鈕直接貼給 Gemini。
> 除了設定圖以外，每張都要附上這隻角色的設定圖；設定圖本身附男刀的立繪當畫風參考。

## 角色設定

- 定位：回復流＋中毒流，敵人中毒時自己會回血（天生技能「八嘎NONO」），主動技能「疫情散布」是回血＋讓敵人大量中毒
- 外型：駝背的男生，綠色皮膚、身上和臉上有縫線疤痕，兩側太陽穴各拴著一顆大螺絲釘；亂翹的黑髮帶一撮灰白、額頭上推著一副圓形護目鏡（鏡片有裂痕）、黑眼圈＋瘋狂科學家的咧嘴笑；過大的白色科學袍（沾著綠色污漬、袖子太長），裡面是灰色背心、深色褲子、橡膠手套；手拿冒泡的綠色毒藥瓶，腰間還插著好幾瓶
- 主色：綠（皮膚、毒藥）、白（科學袍）；點綴色：黃（手套、警示標籤）、灰

## 提示詞

### ① 角色設定圖 `frank_sheet`（附男刀立繪當畫風參考）
```
Character design reference sheet of a new character in three standing poses side by side: front view, side view facing right, back view. Neutral standing pose, hunched over, holding a green poison flask. Match the art style and pixel density of the reference image, but this is a different character.
A hunchbacked young man with green skin and stitched scars on his face and arms, a large metal bolt screwed into each temple, messy black hair with a gray streak, round cracked goggles pushed up on his forehead, dark rings under his eyes and a manic grin, an oversized white lab coat stained with green splotches and sleeves too long, a gray vest, dark pants, yellow rubber gloves, holding a bubbling green poison flask, more flasks tucked in his belt. About 4 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ② 立繪 `frank_portrait`
```
Same character as the reference image. Mad scientist full-body pose for a character select screen: holding up a bubbling green flask and peering at it with a manic grin, green fumes rising, lab coat flaring, slight 3/4 view facing right.
A hunchbacked young man with green skin and stitched scars on his face and arms, a large metal bolt screwed into each temple, messy black hair with a gray streak, round cracked goggles pushed up on his forehead, dark rings under his eyes and a manic grin, an oversized white lab coat stained with green splotches and sleeves too long, a gray vest, dark pants, yellow rubber gloves, holding a bubbling green poison flask, more flasks tucked in his belt. About 4 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ③ 待機 `frank_idle`
```
Same character as the reference image. Battle-ready idle stance, side view facing right, hunched forward, a green poison flask held ready to throw, the other hand fidgeting, twitchy grin.
A hunchbacked young man with green skin and stitched scars on his face and arms, a large metal bolt screwed into each temple, messy black hair with a gray streak, round cracked goggles pushed up on his forehead, dark rings under his eyes and a manic grin, an oversized white lab coat stained with green splotches and sleeves too long, a gray vest, dark pants, yellow rubber gloves, holding a bubbling green poison flask, more flasks tucked in his belt. About 4 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ④ 攻擊 `frank_attack`
```
Same character as the reference image. Mid-attack: hurling a green poison flask toward the right, the flask spinning in the air with green liquid splashing, side view facing right.
A hunchbacked young man with green skin and stitched scars on his face and arms, a large metal bolt screwed into each temple, messy black hair with a gray streak, round cracked goggles pushed up on his forehead, dark rings under his eyes and a manic grin, an oversized white lab coat stained with green splotches and sleeves too long, a gray vest, dark pants, yellow rubber gloves, holding a bubbling green poison flask, more flasks tucked in his belt. About 4 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ⑤ 受傷 `frank_hurt`
```
Same character as the reference image. Getting hit: recoiling backward, goggles knocked askew, green liquid sloshing out of his flask, side view facing right.
A hunchbacked young man with green skin and stitched scars on his face and arms, a large metal bolt screwed into each temple, messy black hair with a gray streak, round cracked goggles pushed up on his forehead, dark rings under his eyes and a manic grin, an oversized white lab coat stained with green splotches and sleeves too long, a gray vest, dark pants, yellow rubber gloves, holding a bubbling green poison flask, more flasks tucked in his belt. About 4 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ⑥ 施放技能 `frank_skill`（主動技能「疫情散布」）
```
Same character as the reference image. Special move "Spread the Plague": smashing a big flask on the ground so a thick toxic green cloud billows out toward the right, while small green healing sparkles and plus signs float up around him, side view facing right.
A hunchbacked young man with green skin and stitched scars on his face and arms, a large metal bolt screwed into each temple, messy black hair with a gray streak, round cracked goggles pushed up on his forehead, dark rings under his eyes and a manic grin, an oversized white lab coat stained with green splotches and sleeves too long, a gray vest, dark pants, yellow rubber gloves, holding a bubbling green poison flask, more flasks tucked in his belt. About 4 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ⑦ 勝利 `frank_victory`
```
Same character as the reference image. Victory pose: holding two flasks up high and laughing maniacally, green bubbles floating around him, side view facing right.
A hunchbacked young man with green skin and stitched scars on his face and arms, a large metal bolt screwed into each temple, messy black hair with a gray streak, round cracked goggles pushed up on his forehead, dark rings under his eyes and a manic grin, an oversized white lab coat stained with green splotches and sleeves too long, a gray vest, dark pants, yellow rubber gloves, holding a bubbling green poison flask, more flasks tucked in his belt. About 4 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ⑧ 死亡 `frank_death`
```
Same character as the reference image. Defeated: collapsed face down on the ground, goggles fallen off, a broken flask leaking a small green puddle beside him, head toward the right.
A hunchbacked young man with green skin and stitched scars on his face and arms, a large metal bolt screwed into each temple, messy black hair with a gray streak, round cracked goggles pushed up on his forehead, dark rings under his eyes and a manic grin, an oversized white lab coat stained with green splotches and sleeves too long, a gray vest, dark pants, yellow rubber gloves, holding a bubbling green poison flask, more flasks tucked in his belt. About 4 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ⑨ 天生技能圖示 `frank_skill_passive`
```
Japanese 16-bit pixel art game skill icon, square, bold readable silhouette, clean 1-pixel dark outline, limited palette, centered, solid flat magenta background (#FF00FF), no text, no border, no frame.
Icon for "Baka No No": a green poison droplet with a small skull flowing into a red heart with a plus sign.
```

### ⑨ 主動技能圖示 `frank_skill_active`
```
Japanese 16-bit pixel art game skill icon, square, bold readable silhouette, clean 1-pixel dark outline, limited palette, centered, solid flat magenta background (#FF00FF), no text, no border, no frame.
Icon for "Spread the Plague": a cracked green poison flask releasing a swirling toxic green cloud.
```
