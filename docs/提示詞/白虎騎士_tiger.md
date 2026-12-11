# 白虎騎士（`tiger`）完整提示詞

> 由 `tools/build_prompts.py` 從美術風格指南自動產生，請不要直接修改這個檔案。
> 每段都已經組好（動作＋角色描述＋共用風格），按右上角複製按鈕直接貼給 Gemini。
> 除了設定圖以外，每張都要附上這隻角色的設定圖；設定圖本身附男刀的立繪當畫風參考。

## 角色設定

- 定位：普攻流騎士，攻速最快（2.5），施放技能時再加速（天生技能「天助我也」）；主動技能「快打旋風」是旋風連打，每放一次攻擊力 +5
- 外型：活潑自信的妙齡女子，粉紅色短髮（鮑伯頭）、運動內衣＋黑色瑜珈褲、白色運動鞋與護腕，身材健美；騎著一隻跟小馬一樣大的白色波斯貓（長毛蓬鬆、扁臉、一臉不耐煩），貓身上有淡灰色虎紋呼應「白虎」，背上一個小鞍；手拿紅黃色的大玩具槌（會發出啾啾聲的那種）
- 主色：粉紅、白、黑；點綴色：紅、黃（玩具槌）
- 有騎乘坐騎，圖會比較寬，後製時會以「人＋貓」整體統一大小

## 提示詞

### ① 角色設定圖 `tiger_sheet.png`（附男刀立繪當畫風參考）
```
Character design reference sheet of a new character in three poses side by side: front view, side view facing right, back view, the woman riding the cat in a neutral pose. Match the art style, pixel density and body proportions of the reference image, but this is a different character.
A cheerful, confident young adult woman with a short pink bob haircut and a playful grin, wearing a pink sports bra top, black yoga leggings, white sneakers and white wristbands, fit athletic build, riding a huge fluffy white Persian cat as big as a pony: long fluffy white fur with faint gray tiger stripes, a flat grumpy face, a small saddle with a red tassel. She wields an oversized red and yellow plastic squeaky toy hammer. The rider is about 4 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ② 立繪 `tiger_portrait.png`
```
Same character as the reference image. Fun full-body pose for a character select screen: sitting sideways on the cat's back, toy hammer resting on her shoulder, winking and making a V sign, the cat looking bored, slight 3/4 view facing right.
A cheerful, confident young adult woman with a short pink bob haircut and a playful grin, wearing a pink sports bra top, black yoga leggings, white sneakers and white wristbands, fit athletic build, riding a huge fluffy white Persian cat as big as a pony: long fluffy white fur with faint gray tiger stripes, a flat grumpy face, a small saddle with a red tassel. She wields an oversized red and yellow plastic squeaky toy hammer. The rider is about 4 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ③ 待機 `tiger_idle.png`
```
Same character as the reference image. Battle-ready idle stance, side view facing right, the cat crouched low ready to pounce, she leans forward holding the toy hammer up with both hands, excited grin.
A cheerful, confident young adult woman with a short pink bob haircut and a playful grin, wearing a pink sports bra top, black yoga leggings, white sneakers and white wristbands, fit athletic build, riding a huge fluffy white Persian cat as big as a pony: long fluffy white fur with faint gray tiger stripes, a flat grumpy face, a small saddle with a red tassel. She wields an oversized red and yellow plastic squeaky toy hammer. The rider is about 4 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ④ 攻擊 `tiger_attack.png`
```
Same character as the reference image. Mid-attack: the cat pounces forward to the right while she swings the toy hammer down in an overhead bonk, a few small yellow pixel impact stars, side view facing right.
A cheerful, confident young adult woman with a short pink bob haircut and a playful grin, wearing a pink sports bra top, black yoga leggings, white sneakers and white wristbands, fit athletic build, riding a huge fluffy white Persian cat as big as a pony: long fluffy white fur with faint gray tiger stripes, a flat grumpy face, a small saddle with a red tassel. She wields an oversized red and yellow plastic squeaky toy hammer. The rider is about 4 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ⑤ 受傷 `tiger_hurt.png`
```
Same character as the reference image. Getting hit: the cat flinching backward with its fur puffed up, she is almost falling off, eyes squeezed shut, side view facing right.
A cheerful, confident young adult woman with a short pink bob haircut and a playful grin, wearing a pink sports bra top, black yoga leggings, white sneakers and white wristbands, fit athletic build, riding a huge fluffy white Persian cat as big as a pony: long fluffy white fur with faint gray tiger stripes, a flat grumpy face, a small saddle with a red tassel. She wields an oversized red and yellow plastic squeaky toy hammer. The rider is about 4 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ⑥ 施放技能 `tiger_skill.png`（主動技能「快打旋風」）
```
Same character as the reference image. Special move "Whirlwind Rapid Strike": the cat spins in place while she swings the toy hammer in a rapid circle, a pink and white pixel whirlwind swirling around them with motion lines and small yellow stars, side view facing right.
A cheerful, confident young adult woman with a short pink bob haircut and a playful grin, wearing a pink sports bra top, black yoga leggings, white sneakers and white wristbands, fit athletic build, riding a huge fluffy white Persian cat as big as a pony: long fluffy white fur with faint gray tiger stripes, a flat grumpy face, a small saddle with a red tassel. She wields an oversized red and yellow plastic squeaky toy hammer. The rider is about 4 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ⑦ 勝利 `tiger_victory.png`
```
Same character as the reference image. Victory pose: she raises the toy hammer high and cheers, the cat sitting upright proudly with its eyes closed, side view facing right.
A cheerful, confident young adult woman with a short pink bob haircut and a playful grin, wearing a pink sports bra top, black yoga leggings, white sneakers and white wristbands, fit athletic build, riding a huge fluffy white Persian cat as big as a pony: long fluffy white fur with faint gray tiger stripes, a flat grumpy face, a small saddle with a red tassel. She wields an oversized red and yellow plastic squeaky toy hammer. The rider is about 4 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ⑧ 死亡 `tiger_death.png`
```
Same character as the reference image. Defeated: the cat lying flat on the ground exhausted with dizzy swirl eyes, she is slumped across its back with eyes closed, the toy hammer dropped on the ground, head toward the right.
A cheerful, confident young adult woman with a short pink bob haircut and a playful grin, wearing a pink sports bra top, black yoga leggings, white sneakers and white wristbands, fit athletic build, riding a huge fluffy white Persian cat as big as a pony: long fluffy white fur with faint gray tiger stripes, a flat grumpy face, a small saddle with a red tassel. She wields an oversized red and yellow plastic squeaky toy hammer. The rider is about 4 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ⑨ 天生技能圖示 `tiger_skill_passive`
```
Japanese 16-bit pixel art game skill icon, square, bold readable silhouette, clean 1-pixel dark outline, limited palette, centered, solid flat magenta background (#FF00FF), no text, no border, no frame.
Icon for "Heaven's Help": a white cat paw with small golden wings and yellow speed lines, glowing with a golden halo.
```

### ⑨ 主動技能圖示 `tiger_skill_active`
```
Japanese 16-bit pixel art game skill icon, square, bold readable silhouette, clean 1-pixel dark outline, limited palette, centered, solid flat magenta background (#FF00FF), no text, no border, no frame.
Icon for "Whirlwind Rapid Strike": a red and yellow toy hammer spinning inside a pink whirlwind with small yellow stars.
```
