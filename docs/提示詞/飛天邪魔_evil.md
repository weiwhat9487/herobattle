# 飛天邪魔（`evil`）完整提示詞

> 由 `tools/build_prompts.py` 從美術風格指南自動產生，請不要直接修改這個檔案。
> 每段都已經組好（動作＋角色描述＋共用風格），按右上角複製按鈕直接貼給 Gemini。
> 除了設定圖以外，每張都要附上這隻角色的設定圖；設定圖本身附男刀的立繪當畫風參考。

## 角色設定

- 定位：閃避流＋暴擊流，戰鬥越久越強（天生技能「亦邪亦正」：每 1.5 秒暴擊、閃避各 +1），主動技能「颳起陣風」傷害來自閃避＋暴擊
- 外型：紫色皮膚的瘦長惡魔，飄在半空中（飛天）；小小的蝙蝠形惡魔翅膀、頭上一對斷掉的惡魔角（一長一短、斷面粗糙）、尖耳朵、亂翹的白色頭髮、發光的黃色眼睛、帶著壞笑露出尖牙；赤裸上半身、精瘦有肌肉線條；破爛的黑色短褲、腰間繞著鐵鍊；細長的尾巴末端是箭頭形；赤腳、腳踝纏破布；手上纏繞紅色雷光
- 主色：紫、黑；點綴色：紅（雷光）、黃（眼睛）、白（頭髮）
- 他是飄在空中的，後製時會讓腳底和其他角色對齊；如果你希望他在遊戲裡看起來是浮空的，我可以另外加上下飄的效果

## 提示詞

### ① 角色設定圖 `evil_sheet`（附男刀立繪當畫風參考）
```
Character design reference sheet of a new character in three standing poses side by side: front view, side view facing right, back view. Neutral standing pose, floating slightly above the ground, red lightning flickering in his hands. Match the art style and pixel density of the reference image, but this is a different character.
A wiry purple-skinned demon floating in the air: small bat-like demon wings, a pair of broken demon horns (one longer, both with jagged broken tips), pointed ears, messy white hair, glowing yellow eyes, a mischievous fanged grin, a bare lean muscular upper body, ragged torn black shorts with a chain wrapped around the waist, a thin tail with an arrowhead tip, bare clawed feet with torn cloth around the ankles, crackling red lightning wrapped around his hands. About 4 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ② 立繪 `evil_portrait`
```
Same character as the reference image. Menacing full-body pose for a character select screen: floating with arms spread, red lightning arcing between his hands, wings open, wicked grin, slight 3/4 view facing right.
A wiry purple-skinned demon floating in the air: small bat-like demon wings, a pair of broken demon horns (one longer, both with jagged broken tips), pointed ears, messy white hair, glowing yellow eyes, a mischievous fanged grin, a bare lean muscular upper body, ragged torn black shorts with a chain wrapped around the waist, a thin tail with an arrowhead tip, bare clawed feet with torn cloth around the ankles, crackling red lightning wrapped around his hands. About 4 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ③ 待機 `evil_idle`
```
Same character as the reference image. Battle-ready idle stance, side view facing right, hovering slightly above the ground, wings half open, red lightning crackling around one raised hand, smirking.
A wiry purple-skinned demon floating in the air: small bat-like demon wings, a pair of broken demon horns (one longer, both with jagged broken tips), pointed ears, messy white hair, glowing yellow eyes, a mischievous fanged grin, a bare lean muscular upper body, ragged torn black shorts with a chain wrapped around the waist, a thin tail with an arrowhead tip, bare clawed feet with torn cloth around the ankles, crackling red lightning wrapped around his hands. About 4 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ④ 攻擊 `evil_attack`
```
Same character as the reference image. Mid-attack: lunging forward to the right and shooting a jagged red lightning bolt from his palm, wings flared back, side view facing right.
A wiry purple-skinned demon floating in the air: small bat-like demon wings, a pair of broken demon horns (one longer, both with jagged broken tips), pointed ears, messy white hair, glowing yellow eyes, a mischievous fanged grin, a bare lean muscular upper body, ragged torn black shorts with a chain wrapped around the waist, a thin tail with an arrowhead tip, bare clawed feet with torn cloth around the ankles, crackling red lightning wrapped around his hands. About 4 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ⑤ 受傷 `evil_hurt`
```
Same character as the reference image. Getting hit: blown backward in the air, wings crumpled, eyes squeezed shut, the red lightning fizzling out, side view facing right.
A wiry purple-skinned demon floating in the air: small bat-like demon wings, a pair of broken demon horns (one longer, both with jagged broken tips), pointed ears, messy white hair, glowing yellow eyes, a mischievous fanged grin, a bare lean muscular upper body, ragged torn black shorts with a chain wrapped around the waist, a thin tail with an arrowhead tip, bare clawed feet with torn cloth around the ankles, crackling red lightning wrapped around his hands. About 4 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ⑥ 施放技能 `evil_skill`（主動技能「颳起陣風」）
```
Same character as the reference image. Special move "Raise a Gale": beating his wings hard to whip up a swirling dark purple whirlwind filled with red lightning that blows toward the right, wild grin, side view facing right.
A wiry purple-skinned demon floating in the air: small bat-like demon wings, a pair of broken demon horns (one longer, both with jagged broken tips), pointed ears, messy white hair, glowing yellow eyes, a mischievous fanged grin, a bare lean muscular upper body, ragged torn black shorts with a chain wrapped around the waist, a thin tail with an arrowhead tip, bare clawed feet with torn cloth around the ankles, crackling red lightning wrapped around his hands. About 4 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ⑦ 勝利 `evil_victory`
```
Same character as the reference image. Victory pose: floating high with arms crossed, wings spread wide, red lightning sparking around him, cackling laugh, side view facing right.
A wiry purple-skinned demon floating in the air: small bat-like demon wings, a pair of broken demon horns (one longer, both with jagged broken tips), pointed ears, messy white hair, glowing yellow eyes, a mischievous fanged grin, a bare lean muscular upper body, ragged torn black shorts with a chain wrapped around the waist, a thin tail with an arrowhead tip, bare clawed feet with torn cloth around the ankles, crackling red lightning wrapped around his hands. About 4 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ⑧ 死亡 `evil_death`
```
Same character as the reference image. Defeated: fallen and lying on his side on the ground, wings limp, eyes closed with swirls, a few last red sparks, head toward the right.
A wiry purple-skinned demon floating in the air: small bat-like demon wings, a pair of broken demon horns (one longer, both with jagged broken tips), pointed ears, messy white hair, glowing yellow eyes, a mischievous fanged grin, a bare lean muscular upper body, ragged torn black shorts with a chain wrapped around the waist, a thin tail with an arrowhead tip, bare clawed feet with torn cloth around the ankles, crackling red lightning wrapped around his hands. About 4 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ⑨ 天生技能圖示 `evil_skill_passive`
```
Japanese 16-bit pixel art game skill icon, square, bold readable silhouette, clean 1-pixel dark outline, limited palette, centered, solid flat magenta background (#FF00FF), no text, no border, no frame.
Icon for "Half Evil, Half Good": a pair of demon wings, one black and one white, with a red lightning bolt and a yellow star between them.
```

### ⑨ 主動技能圖示 `evil_skill_active`
```
Japanese 16-bit pixel art game skill icon, square, bold readable silhouette, clean 1-pixel dark outline, limited palette, centered, solid flat magenta background (#FF00FF), no text, no border, no frame.
Icon for "Raise a Gale": a dark purple whirlwind filled with crackling red lightning.
```
