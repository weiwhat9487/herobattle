# 甲鳥嘴獸長老（`platypus`）完整提示詞

> 由 `tools/build_prompts.py` 從美術風格指南自動產生，請不要直接修改這個檔案。
> 每段都已經組好（動作＋角色描述＋共用風格），按右上角複製按鈕直接貼給 Gemini。
> 除了設定圖以外，每張都要附上這隻角色的設定圖；設定圖本身附男刀的立繪當畫風參考。

## 角色設定

- 定位：精靈流的長老，身邊總有一隻精靈流的粉紅小精靈繞著他轉；天生技能是「和精靈是好朋友」，主動技能是用儀式召喚精靈（能力數值與技能名稱之後再定）
- 外型（原創）：擬人化、用兩隻腳站立的老鴨嘴獸，矮胖；咖啡色的毛有點灰白、扁扁的鴨嘴、半瞇的睿智眼睛、長長的白眉毛和下巴的白鬍鬚、扁平的大尾巴、有蹼的腳；穿著長青苔的綠色連帽祭司長袍（葉子滾邊）、木珠項鍊；拿著纏滿活藤蔓的古老木頭權杖，杖頂有一顆發光的綠芽
- 小精靈：沿用流派卡和流派圖示裡的「粉紅小精靈」（圓圓的粉紅光球、小翅膀、可愛的臉），讓遊戲裡的精靈看起來是同一種生物
- 主色：咖啡、苔綠、米白；點綴色：粉紅（小精靈）、發光的嫩綠（權杖）

## 提示詞

### ① 角色設定圖 `platypus_sheet`（附男刀立繪當畫風參考）
```
Character design reference sheet of a new character in three standing poses side by side: front view, side view facing right, back view. Neutral standing pose, leaning on his vine staff, the tiny pink fairy spirit floating near his shoulder in each pose. Match the art style and pixel density of the reference image, but this is a different character.
An elderly anthropomorphic platypus elder standing upright on two legs, short and stout: brown fur with grayish patches of age, a broad flat duck-like bill, small wise half-closed eyes under long white eyebrows, a wispy white beard on his chin, a wide flat paddle tail, webbed feet, wearing a mossy green hooded shaman robe with leaf-shaped trims and a wooden bead necklace, holding a gnarled ancient wooden staff wrapped in living green vines with a softly glowing green bud at the top. A tiny pink fairy spirit (a round pink wisp with small wings and a cute face) always floats and circles around him, leaving a faint pink sparkle trail. About 3 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ② 立繪 `platypus_portrait`
```
Same character as the reference image. Wise full-body pose for a character select screen: raising the vine staff with its bud glowing, the tiny pink fairy spirit looping around him in a sparkling pink circle, a gentle smile under the bill, slight 3/4 view facing right.
An elderly anthropomorphic platypus elder standing upright on two legs, short and stout: brown fur with grayish patches of age, a broad flat duck-like bill, small wise half-closed eyes under long white eyebrows, a wispy white beard on his chin, a wide flat paddle tail, webbed feet, wearing a mossy green hooded shaman robe with leaf-shaped trims and a wooden bead necklace, holding a gnarled ancient wooden staff wrapped in living green vines with a softly glowing green bud at the top. A tiny pink fairy spirit (a round pink wisp with small wings and a cute face) always floats and circles around him, leaving a faint pink sparkle trail. About 3 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ③ 待機 `platypus_idle`
```
Same character as the reference image. Calm battle-ready idle stance, side view facing right, both hands on the vine staff planted in front of him, the tiny pink fairy spirit circling around his head.
An elderly anthropomorphic platypus elder standing upright on two legs, short and stout: brown fur with grayish patches of age, a broad flat duck-like bill, small wise half-closed eyes under long white eyebrows, a wispy white beard on his chin, a wide flat paddle tail, webbed feet, wearing a mossy green hooded shaman robe with leaf-shaped trims and a wooden bead necklace, holding a gnarled ancient wooden staff wrapped in living green vines with a softly glowing green bud at the top. A tiny pink fairy spirit (a round pink wisp with small wings and a cute face) always floats and circles around him, leaving a faint pink sparkle trail. About 3 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ④ 攻擊 `platypus_attack`
```
Same character as the reference image. Mid-attack: swinging the vine staff forward toward the right, a whip of green vine lashing out from the staff tip, the tiny pink fairy spirit dashing forward beside it, side view facing right.
An elderly anthropomorphic platypus elder standing upright on two legs, short and stout: brown fur with grayish patches of age, a broad flat duck-like bill, small wise half-closed eyes under long white eyebrows, a wispy white beard on his chin, a wide flat paddle tail, webbed feet, wearing a mossy green hooded shaman robe with leaf-shaped trims and a wooden bead necklace, holding a gnarled ancient wooden staff wrapped in living green vines with a softly glowing green bud at the top. A tiny pink fairy spirit (a round pink wisp with small wings and a cute face) always floats and circles around him, leaving a faint pink sparkle trail. About 3 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ⑤ 受傷 `platypus_hurt`
```
Same character as the reference image. Getting hit: stumbling back with his bill wide open and eyes squeezed shut, beard flying, the tiny pink fairy spirit looking worried beside him, side view facing right.
An elderly anthropomorphic platypus elder standing upright on two legs, short and stout: brown fur with grayish patches of age, a broad flat duck-like bill, small wise half-closed eyes under long white eyebrows, a wispy white beard on his chin, a wide flat paddle tail, webbed feet, wearing a mossy green hooded shaman robe with leaf-shaped trims and a wooden bead necklace, holding a gnarled ancient wooden staff wrapped in living green vines with a softly glowing green bud at the top. A tiny pink fairy spirit (a round pink wisp with small wings and a cute face) always floats and circles around him, leaving a faint pink sparkle trail. About 3 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ⑥ 施放技能 `platypus_skill`（主動技能）
```
Same character as the reference image. Special move, a summoning ritual: holding the vine staff high with both hands, a glowing green leafy magic circle on the ground under his feet, vines spiraling upward, and a second tiny pink fairy spirit appearing out of a burst of pink light in front of him toward the right, side view facing right.
An elderly anthropomorphic platypus elder standing upright on two legs, short and stout: brown fur with grayish patches of age, a broad flat duck-like bill, small wise half-closed eyes under long white eyebrows, a wispy white beard on his chin, a wide flat paddle tail, webbed feet, wearing a mossy green hooded shaman robe with leaf-shaped trims and a wooden bead necklace, holding a gnarled ancient wooden staff wrapped in living green vines with a softly glowing green bud at the top. A tiny pink fairy spirit (a round pink wisp with small wings and a cute face) always floats and circles around him, leaving a faint pink sparkle trail. About 3 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ⑦ 勝利 `platypus_victory`
```
Same character as the reference image. Victory pose: chuckling happily with eyes closed, raising the staff, the tiny pink fairy spirit doing a happy loop above his head with little hearts, side view facing right.
An elderly anthropomorphic platypus elder standing upright on two legs, short and stout: brown fur with grayish patches of age, a broad flat duck-like bill, small wise half-closed eyes under long white eyebrows, a wispy white beard on his chin, a wide flat paddle tail, webbed feet, wearing a mossy green hooded shaman robe with leaf-shaped trims and a wooden bead necklace, holding a gnarled ancient wooden staff wrapped in living green vines with a softly glowing green bud at the top. A tiny pink fairy spirit (a round pink wisp with small wings and a cute face) always floats and circles around him, leaving a faint pink sparkle trail. About 3 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ⑧ 死亡 `platypus_death`
```
Same character as the reference image. Defeated: lying face down on the ground with his tail flat, the vine staff dropped beside him and its bud no longer glowing, the tiny pink fairy spirit drooping sadly above him, head toward the right.
An elderly anthropomorphic platypus elder standing upright on two legs, short and stout: brown fur with grayish patches of age, a broad flat duck-like bill, small wise half-closed eyes under long white eyebrows, a wispy white beard on his chin, a wide flat paddle tail, webbed feet, wearing a mossy green hooded shaman robe with leaf-shaped trims and a wooden bead necklace, holding a gnarled ancient wooden staff wrapped in living green vines with a softly glowing green bud at the top. A tiny pink fairy spirit (a round pink wisp with small wings and a cute face) always floats and circles around him, leaving a faint pink sparkle trail. About 3 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ⑨ 天生技能圖示 `platypus_skill_passive`
```
Japanese 16-bit pixel art game skill icon, square, bold readable silhouette, clean 1-pixel dark outline, limited palette, centered, solid flat magenta background (#FF00FF), no text, no border, no frame.
Icon showing friendship: the smiling face of an old platypus with a white beard and the tiny pink fairy spirit (a round pink wisp with small wings and a cute face) side by side, cheek to cheek, with a small pink heart between them.
```

### ⑨ 主動技能圖示 `platypus_skill_active`
```
Japanese 16-bit pixel art game skill icon, square, bold readable silhouette, clean 1-pixel dark outline, limited palette, centered, solid flat magenta background (#FF00FF), no text, no border, no frame.
Icon of a summoning ritual: a glowing green leafy magic circle with vines spiraling up from it, and a tiny pink fairy spirit (a round pink wisp with small wings and a cute face) rising out of the circle in a burst of pink light.
```
