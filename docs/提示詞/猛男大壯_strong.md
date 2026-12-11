# 猛男大壯（`strong`）完整提示詞

> 由 `tools/build_prompts.py` 從美術風格指南自動產生，請不要直接修改這個檔案。
> 每段都已經組好（動作＋角色描述＋共用風格），按右上角複製按鈕直接貼給 Gemini。
> 除了設定圖以外，每張都要附上這隻角色的設定圖；設定圖本身附男刀的立繪當畫風參考。

## 角色設定

- 定位：生命流力士，攻擊力最高（22），流派卡越多種血越厚（天生技能「我是健人」），主動技能「壯漢互懟」是拿啞鈴重砸
- 外型：有在健身的短髮男子（平頭、曬成小麥色的皮膚、自信的露齒笑），額頭上有一個紅色大寫字母「I」的烙印；黑色坦克背心、白色運動短褲、白色高筒襪配運動鞋、手腕戴護腕；兩手各拿一個黑色啞鈴當武器；肌肉發達但不誇張
- 主色：黑、白、小麥膚色；點綴色：紅（額頭的 I）、銀（啞鈴）

## 提示詞

### ① 角色設定圖 `strong_sheet`（附男刀立繪當畫風參考）
```
Character design reference sheet of a new character in three standing poses side by side: front view, side view facing right, back view. Neutral standing pose, a dumbbell in each hand. Match the art style and pixel density of the reference image, but this is a different character.
A muscular gym guy: a short buzz cut, tanned skin, a confident toothy grin, a bold red capital letter I branded on his forehead, a black tank top, white athletic shorts, white high socks and sneakers, black sweatbands on his wrists, holding a heavy black and silver dumbbell in each hand, big but natural-looking muscles, about 4 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ② 立繪 `strong_portrait`
```
Same character as the reference image. Confident full-body pose for a character select screen: double biceps flex holding the dumbbells, big grin, a small sparkle on his teeth, slight 3/4 view facing right.
A muscular gym guy: a short buzz cut, tanned skin, a confident toothy grin, a bold red capital letter I branded on his forehead, a black tank top, white athletic shorts, white high socks and sneakers, black sweatbands on his wrists, holding a heavy black and silver dumbbell in each hand, big but natural-looking muscles, about 4 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ③ 待機 `strong_idle`
```
Same character as the reference image. Battle-ready idle stance, side view facing right, knees bent, dumbbells held up at chest height like a boxer, focused grin.
A muscular gym guy: a short buzz cut, tanned skin, a confident toothy grin, a bold red capital letter I branded on his forehead, a black tank top, white athletic shorts, white high socks and sneakers, black sweatbands on his wrists, holding a heavy black and silver dumbbell in each hand, big but natural-looking muscles, about 4 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ④ 攻擊 `strong_attack`
```
Same character as the reference image. Mid-attack: a powerful forward punch to the right with a dumbbell in his fist, a short white pixel impact arc, side view facing right.
A muscular gym guy: a short buzz cut, tanned skin, a confident toothy grin, a bold red capital letter I branded on his forehead, a black tank top, white athletic shorts, white high socks and sneakers, black sweatbands on his wrists, holding a heavy black and silver dumbbell in each hand, big but natural-looking muscles, about 4 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ⑤ 受傷 `strong_hurt`
```
Same character as the reference image. Getting hit: staggering backward, one eye shut, gritted teeth, a dumbbell slipping from one hand, side view facing right.
A muscular gym guy: a short buzz cut, tanned skin, a confident toothy grin, a bold red capital letter I branded on his forehead, a black tank top, white athletic shorts, white high socks and sneakers, black sweatbands on his wrists, holding a heavy black and silver dumbbell in each hand, big but natural-looking muscles, about 4 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ⑥ 施放技能 `strong_skill`（主動技能「壯漢互懟」）
```
Same character as the reference image. Special move "Tough Guy Clash": slamming both dumbbells together toward the right, a big yellow and white impact burst with flying sweat drops, the I on his forehead glowing red, side view facing right.
A muscular gym guy: a short buzz cut, tanned skin, a confident toothy grin, a bold red capital letter I branded on his forehead, a black tank top, white athletic shorts, white high socks and sneakers, black sweatbands on his wrists, holding a heavy black and silver dumbbell in each hand, big but natural-looking muscles, about 4 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ⑦ 勝利 `strong_victory`
```
Same character as the reference image. Victory pose: flexing one arm and raising a dumbbell high with the other, shining grin, side view facing right.
A muscular gym guy: a short buzz cut, tanned skin, a confident toothy grin, a bold red capital letter I branded on his forehead, a black tank top, white athletic shorts, white high socks and sneakers, black sweatbands on his wrists, holding a heavy black and silver dumbbell in each hand, big but natural-looking muscles, about 4 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ⑧ 死亡 `strong_death`
```
Same character as the reference image. Defeated: lying flat on his back on the ground, eyes closed with swirls, the dumbbells dropped beside him, head toward the right.
A muscular gym guy: a short buzz cut, tanned skin, a confident toothy grin, a bold red capital letter I branded on his forehead, a black tank top, white athletic shorts, white high socks and sneakers, black sweatbands on his wrists, holding a heavy black and silver dumbbell in each hand, big but natural-looking muscles, about 4 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ⑨ 天生技能圖示 `strong_skill_passive`
```
Japanese 16-bit pixel art game skill icon, square, bold readable silhouette, clean 1-pixel dark outline, limited palette, centered, solid flat magenta background (#FF00FF), no text, no border, no frame.
Icon for "I Am Fit": a flexing bicep arm with a green heart and a small plus sign.
```

### ⑨ 主動技能圖示 `strong_skill_active`
```
Japanese 16-bit pixel art game skill icon, square, bold readable silhouette, clean 1-pixel dark outline, limited palette, centered, solid flat magenta background (#FF00FF), no text, no border, no frame.
Icon for "Tough Guy Clash": two black and silver dumbbells crashing together with a yellow impact burst.
```
