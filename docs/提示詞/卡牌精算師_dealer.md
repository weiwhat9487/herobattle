# 卡牌精算師（`dealer`）完整提示詞

> 由 `tools/build_prompts.py` 從美術風格指南自動產生，請不要直接修改這個檔案。
> 每段都已經組好（動作＋角色描述＋共用風格），按右上角複製按鈕直接貼給 Gemini。
> 除了設定圖以外，每張都要附上這隻角色的設定圖；設定圖本身附男刀的立繪當畫風參考。

## 角色設定

- 定位：用撲克牌戰鬥的魔術師；普攻是丟出 4 張撲克牌，主動技能是拱起身子射出魔性的粉色極光光束（能力數值與技能名稱之後再定）
- 外型（原創）：銀白色頭髮、單邊黑色眼罩、奸詐的瞇眼笑，左右臉頰各有一個紅色方塊記號、像血一樣往下滴；白色七分袖長袍，袍子上有黑桃、紅心、梅花、方塊圖案；前臂露出，有隱約的肌肉線條；手指間總是夾著一疊撲克牌
- 主色：白、黑、紅；點綴色：魔性的粉紅與銀光（技能光束）

## 提示詞

### ① 角色設定圖 `dealer_sheet`（附男刀立繪當畫風參考）
```
Character design reference sheet of a new character in three standing poses side by side: front view, side view facing right, back view. Neutral standing pose, shuffling a deck of playing cards between his hands. Match the art style and pixel density of the reference image, but this is a different character.
A tall, lean and theatrical card magician: messy silver-white hair, a black eye patch over his left eye, a sly narrow-eyed grin, a small red diamond mark on each cheek with a thin red drip running down from it like a trickle of blood, a long flowing white robe with three-quarter sleeves decorated with black spade and club symbols and red heart and diamond symbols, bare forearms with faint lean muscle lines, a black sash at the waist, slim black pants and pointed black shoes, a fanned hand of playing cards always held between his fingers. About 4 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ② 立繪 `dealer_portrait`
```
Same character as the reference image. Showy full-body pose for a character select screen: one hand fanning out four playing cards toward the viewer, the other hand on his hip, playing cards floating around him, sly grin, slight 3/4 view facing right.
A tall, lean and theatrical card magician: messy silver-white hair, a black eye patch over his left eye, a sly narrow-eyed grin, a small red diamond mark on each cheek with a thin red drip running down from it like a trickle of blood, a long flowing white robe with three-quarter sleeves decorated with black spade and club symbols and red heart and diamond symbols, bare forearms with faint lean muscle lines, a black sash at the waist, slim black pants and pointed black shoes, a fanned hand of playing cards always held between his fingers. About 4 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ③ 待機 `dealer_idle`
```
Same character as the reference image. Relaxed battle-ready idle stance, side view facing right, casually flipping a playing card between two fingers, sly grin.
A tall, lean and theatrical card magician: messy silver-white hair, a black eye patch over his left eye, a sly narrow-eyed grin, a small red diamond mark on each cheek with a thin red drip running down from it like a trickle of blood, a long flowing white robe with three-quarter sleeves decorated with black spade and club symbols and red heart and diamond symbols, bare forearms with faint lean muscle lines, a black sash at the waist, slim black pants and pointed black shoes, a fanned hand of playing cards always held between his fingers. About 4 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ④ 攻擊 `dealer_attack`
```
Same character as the reference image. Mid-attack: a sharp sideways throw toward the right, four playing cards flying out in a spread fan with short speed lines, side view facing right.
A tall, lean and theatrical card magician: messy silver-white hair, a black eye patch over his left eye, a sly narrow-eyed grin, a small red diamond mark on each cheek with a thin red drip running down from it like a trickle of blood, a long flowing white robe with three-quarter sleeves decorated with black spade and club symbols and red heart and diamond symbols, bare forearms with faint lean muscle lines, a black sash at the waist, slim black pants and pointed black shoes, a fanned hand of playing cards always held between his fingers. About 4 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ⑤ 受傷 `dealer_hurt`
```
Same character as the reference image. Getting hit: knocked back with a pained grimace, a few playing cards scattering from his hand, side view facing right.
A tall, lean and theatrical card magician: messy silver-white hair, a black eye patch over his left eye, a sly narrow-eyed grin, a small red diamond mark on each cheek with a thin red drip running down from it like a trickle of blood, a long flowing white robe with three-quarter sleeves decorated with black spade and club symbols and red heart and diamond symbols, bare forearms with faint lean muscle lines, a black sash at the waist, slim black pants and pointed black shoes, a fanned hand of playing cards always held between his fingers. About 4 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ⑥ 施放技能 `dealer_skill`（主動技能）
```
Same character as the reference image. Special move: he leans far back in a dramatic arched backbend with his hips and lower belly pushed forward toward the right, arms spread wide, and fires a bewitching wavy beam of pink and silver light toward the right, like an aurora with irregular rippling light waves and a soft glowing halo, side view facing right. The whole beam must fit inside the image with empty magenta space on the right.
A tall, lean and theatrical card magician: messy silver-white hair, a black eye patch over his left eye, a sly narrow-eyed grin, a small red diamond mark on each cheek with a thin red drip running down from it like a trickle of blood, a long flowing white robe with three-quarter sleeves decorated with black spade and club symbols and red heart and diamond symbols, bare forearms with faint lean muscle lines, a black sash at the waist, slim black pants and pointed black shoes, a fanned hand of playing cards always held between his fingers. About 4 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ⑦ 勝利 `dealer_victory`
```
Same character as the reference image. Victory pose: a showman's bow while tossing a whole deck of playing cards into the air like confetti, sly grin, side view facing right.
A tall, lean and theatrical card magician: messy silver-white hair, a black eye patch over his left eye, a sly narrow-eyed grin, a small red diamond mark on each cheek with a thin red drip running down from it like a trickle of blood, a long flowing white robe with three-quarter sleeves decorated with black spade and club symbols and red heart and diamond symbols, bare forearms with faint lean muscle lines, a black sash at the waist, slim black pants and pointed black shoes, a fanned hand of playing cards always held between his fingers. About 4 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ⑧ 死亡 `dealer_death`
```
Same character as the reference image. Defeated: collapsed on his back on the ground, playing cards scattered all around him, head toward the right.
A tall, lean and theatrical card magician: messy silver-white hair, a black eye patch over his left eye, a sly narrow-eyed grin, a small red diamond mark on each cheek with a thin red drip running down from it like a trickle of blood, a long flowing white robe with three-quarter sleeves decorated with black spade and club symbols and red heart and diamond symbols, bare forearms with faint lean muscle lines, a black sash at the waist, slim black pants and pointed black shoes, a fanned hand of playing cards always held between his fingers. About 4 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ⑨ 天生技能圖示 `dealer_skill_passive`
```
Japanese 16-bit pixel art game skill icon, square, bold readable silhouette, clean 1-pixel dark outline, limited palette, centered, solid flat magenta background (#FF00FF), no text, no border, no frame.
Icon of four playing cards fanned out like a hand: the ace of spades, the ace of hearts, the ace of clubs and the ace of diamonds, with a small sparkle.
```

### ⑨ 主動技能圖示 `dealer_skill_active`
```
Japanese 16-bit pixel art game skill icon, square, bold readable silhouette, clean 1-pixel dark outline, limited palette, centered, solid flat magenta background (#FF00FF), no text, no border, no frame.
Close-up icon of a sly man's face with silver-white hair, a black eye patch and a red diamond mark on his cheek, grinning slyly while licking his upper lip, a small pink heart forming at the tip of his tongue.
```
