# 馬來貘貘（`panda`）完整提示詞

> 由 `tools/build_prompts.py` 從美術風格指南自動產生，請不要直接修改這個檔案。
> 每段都已經組好（動作＋角色描述＋共用風格），按右上角複製按鈕直接貼給 Gemini。
> 除了設定圖以外，每張都要附上這隻角色的設定圖；設定圖本身附男刀的立繪當畫風參考。

## 角色設定

- 定位：回復流坦克，血量最高（1250），被打時有機率回血（天生技能「你打我回」）；主動技能「壯漢互懟」是回血＋重拳
- 外型：馬來貘人（原本的熊貓造型讓 Gemini 一直觸發版權限制，改成馬來貘）。用兩隻腳站立、圓滾滾的大肚子；黑頭黑臉、上半身黑色（肩膀、胸口、手臂），下半身白色（肚子、屁股），黑色的腿和小蹄子；短短下垂的長鼻子、白邊的小圓耳朵、瞇起來的狡猾眼睛和陰險的笑；脖子掛一枚金幣墜子呼應名字裡的「富」
- 武器：吐出長長的粉紅色舌頭戳人
- 主動技能：上半身突然變得超壯（手臂、肩膀、胸口長出大塊肌肉，下半身還是肥肥的），用力揍出一拳
- 主色：黑、白；點綴色：粉紅（舌頭）、金（墜子）
- 角色 ID 維持 `panda`（遊戲資料和存檔都用這個 ID），檔名一樣用 `panda_動作`

## 提示詞

### ① 角色設定圖 `panda_sheet`（附男刀立繪當畫風參考）
```
Character design reference sheet of a new character in three standing poses side by side: front view, side view facing right, back view. Neutral standing pose, hands rubbing together sneakily. Match the art style and pixel density of the reference image, but this is a different character.
A sly, scheming anthropomorphic Malayan tapir standing upright on two legs: a chubby round body with a big belly; a black head and black face, black shoulders, chest and arms, and a white lower body (belly, hips and rump), black legs and feet with small hooves; a short drooping flexible snout, small round ears with white rims, narrow shifty eyes and a sneaky smirk, a small gold coin pendant on a chain around his neck. He fights by shooting out a long sticky pink tongue to poke enemies. No clothes except the pendant. About 3.5 heads tall, wider and heavier than a normal person.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ② 立繪 `panda_portrait`
```
Same character as the reference image. Scheming full-body pose for a character select screen: rubbing his hands together with a sly grin, one eye narrowed, the gold pendant glinting, the tip of his pink tongue licking his lips, slight 3/4 view facing right.
A sly, scheming anthropomorphic Malayan tapir standing upright on two legs: a chubby round body with a big belly; a black head and black face, black shoulders, chest and arms, and a white lower body (belly, hips and rump), black legs and feet with small hooves; a short drooping flexible snout, small round ears with white rims, narrow shifty eyes and a sneaky smirk, a small gold coin pendant on a chain around his neck. He fights by shooting out a long sticky pink tongue to poke enemies. No clothes except the pendant. About 3.5 heads tall, wider and heavier than a normal person.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ③ 待機 `panda_idle`
```
Same character as the reference image. Battle-ready idle stance, side view facing right, hunched slightly forward, hands held in front of his belly as if plotting something, narrow eyes, the tip of his pink tongue peeking out.
A sly, scheming anthropomorphic Malayan tapir standing upright on two legs: a chubby round body with a big belly; a black head and black face, black shoulders, chest and arms, and a white lower body (belly, hips and rump), black legs and feet with small hooves; a short drooping flexible snout, small round ears with white rims, narrow shifty eyes and a sneaky smirk, a small gold coin pendant on a chain around his neck. He fights by shooting out a long sticky pink tongue to poke enemies. No clothes except the pendant. About 3.5 heads tall, wider and heavier than a normal person.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ④ 攻擊 `panda_attack`
```
Same character as the reference image. Mid-attack: shooting his long pink tongue straight out toward the right to poke the enemy, a small white pixel impact star at the tongue tip, body leaning forward, side view facing right.
A sly, scheming anthropomorphic Malayan tapir standing upright on two legs: a chubby round body with a big belly; a black head and black face, black shoulders, chest and arms, and a white lower body (belly, hips and rump), black legs and feet with small hooves; a short drooping flexible snout, small round ears with white rims, narrow shifty eyes and a sneaky smirk, a small gold coin pendant on a chain around his neck. He fights by shooting out a long sticky pink tongue to poke enemies. No clothes except the pendant. About 3.5 heads tall, wider and heavier than a normal person.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ⑤ 受傷 `panda_hurt`
```
Same character as the reference image. Getting hit: knocked backward, belly wobbling, eyes squeezed shut, tongue flopping out of his mouth, side view facing right.
A sly, scheming anthropomorphic Malayan tapir standing upright on two legs: a chubby round body with a big belly; a black head and black face, black shoulders, chest and arms, and a white lower body (belly, hips and rump), black legs and feet with small hooves; a short drooping flexible snout, small round ears with white rims, narrow shifty eyes and a sneaky smirk, a small gold coin pendant on a chain around his neck. He fights by shooting out a long sticky pink tongue to poke enemies. No clothes except the pendant. About 3.5 heads tall, wider and heavier than a normal person.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ⑥ 施放技能 `panda_skill`（主動技能「壯漢互懟」）
```
Same character as the reference image. Special move "Tough Guy Clash": his upper body suddenly bulks up with huge bulging black arm, shoulder and chest muscles while his white lower body stays chubby, throwing a massive punch toward the right with a big yellow and white impact burst, green healing sparkles and small green plus signs floating around him, evil grin, side view facing right.
A sly, scheming anthropomorphic Malayan tapir standing upright on two legs: a chubby round body with a big belly; a black head and black face, black shoulders, chest and arms, and a white lower body (belly, hips and rump), black legs and feet with small hooves; a short drooping flexible snout, small round ears with white rims, narrow shifty eyes and a sneaky smirk, a small gold coin pendant on a chain around his neck. He fights by shooting out a long sticky pink tongue to poke enemies. No clothes except the pendant. About 3.5 heads tall, wider and heavier than a normal person.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ⑦ 勝利 `panda_victory`
```
Same character as the reference image. Victory pose: rubbing his hands together and snickering, tongue sticking out mockingly, the gold pendant glinting, side view facing right.
A sly, scheming anthropomorphic Malayan tapir standing upright on two legs: a chubby round body with a big belly; a black head and black face, black shoulders, chest and arms, and a white lower body (belly, hips and rump), black legs and feet with small hooves; a short drooping flexible snout, small round ears with white rims, narrow shifty eyes and a sneaky smirk, a small gold coin pendant on a chain around his neck. He fights by shooting out a long sticky pink tongue to poke enemies. No clothes except the pendant. About 3.5 heads tall, wider and heavier than a normal person.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ⑧ 死亡 `panda_death`
```
Same character as the reference image. Defeated: lying flat on his back on the ground, belly up, swirly dizzy eyes, tongue hanging out of his mouth, head toward the right.
A sly, scheming anthropomorphic Malayan tapir standing upright on two legs: a chubby round body with a big belly; a black head and black face, black shoulders, chest and arms, and a white lower body (belly, hips and rump), black legs and feet with small hooves; a short drooping flexible snout, small round ears with white rims, narrow shifty eyes and a sneaky smirk, a small gold coin pendant on a chain around his neck. He fights by shooting out a long sticky pink tongue to poke enemies. No clothes except the pendant. About 3.5 heads tall, wider and heavier than a normal person.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ⑨ 天生技能圖示 `panda_skill_passive`
```
Japanese 16-bit pixel art game skill icon, square, bold readable silhouette, clean 1-pixel dark outline, limited palette, centered, solid flat magenta background (#FF00FF), no text, no border, no frame.
Icon for "You Hit, I Heal": a sly black and white tapir face with narrow eyes next to a green heart with a small green plus sign.
```

### ⑨ 主動技能圖示 `panda_skill_active`
```
Japanese 16-bit pixel art game skill icon, square, bold readable silhouette, clean 1-pixel dark outline, limited palette, centered, solid flat magenta background (#FF00FF), no text, no border, no frame.
Icon for "Tough Guy Clash": a huge muscular black arm throwing a punch with a yellow impact burst and a small green plus sign.
```
