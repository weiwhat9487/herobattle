# 甲賀捲菸（`ninja`）完整提示詞

> 由 `tools/build_prompts.py` 從美術風格指南自動產生，請不要直接修改這個檔案。
> 每段都已經組好（動作＋角色描述＋共用風格），按右上角複製按鈕直接貼給 Gemini。
> 除了設定圖以外，每張都要附上這隻角色的設定圖；設定圖本身附男刀的立繪當畫風參考。

## 角色設定

- 定位：閃避流忍者，越打越難打中（天生技能「一閃一閃」：每場戰鬥結束閃避率 +1），主動技能「忍術快斬」是瞬間兩連斬＋短暫提高閃避
- 外型：慵懶又帥氣的年輕男忍者，名字的「捲菸」做成嘴角叼一根手捲菸（菸頭一點橘光、一縷灰煙），呼應忍者的煙霧；深棕色亂髮綁短馬尾、睡眼惺忪；抹茶綠忍者服配深綠滾邊，深綠面罩拉到脖子當圍巾（尾端飄動）；前臂和小腿纏米白繃帶，黑色分趾鞋，深棕腰帶插著苦無，背上一把黑柄忍者刀，反手持刀；身材精瘦靈活
- 主色：抹茶綠、深綠、米白、黑；點綴色：橘（菸頭）、灰（煙）
- 第一次產生設定圖時，可以附上男刀的立繪當「畫風參考」，讓兩隻角色的畫風、像素密度、頭身比例一致

## 提示詞

### ① 角色設定圖 `sheet.png`
```
Character design reference sheet of a new character in three standing poses side by side: front view, side view facing right, back view. Neutral standing pose, ninjato worn on his back. Match the art style, pixel density and body proportions of the reference image, but this is a different character.
A cool, laid-back young male ninja: messy dark brown hair tied in a short ponytail, sleepy half-closed eyes, a thin hand-rolled cigarette in the corner of his mouth with a tiny orange ember and a thin wisp of gray smoke, a dark green face mask pulled down around his neck like a scarf with long trailing ends, a matcha green ninja outfit with darker green trim, cream bandage wraps on his forearms and shins, black split-toe tabi shoes, a dark brown sash holding several kunai, a short straight ninjato with a black handle, slim agile build, about 4 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ② 立繪 `portrait.png`
```
Same character as the reference image. Cool full-body pose for a character select screen: arms crossed, a kunai held between two fingers, smoke curling up from his cigarette, scarf ends drifting in the wind, slight 3/4 view facing right.
A cool, laid-back young male ninja: messy dark brown hair tied in a short ponytail, sleepy half-closed eyes, a thin hand-rolled cigarette in the corner of his mouth with a tiny orange ember and a thin wisp of gray smoke, a dark green face mask pulled down around his neck like a scarf with long trailing ends, a matcha green ninja outfit with darker green trim, cream bandage wraps on his forearms and shins, black split-toe tabi shoes, a dark brown sash holding several kunai, a short straight ninjato with a black handle, slim agile build, about 4 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ③ 待機 `idle.png`
```
Same character as the reference image. Battle-ready idle stance, side view facing right, low crouch on the balls of his feet, ninjato held in a reverse grip in his front hand, the other hand ready with a kunai, relaxed half-closed eyes.
A cool, laid-back young male ninja: messy dark brown hair tied in a short ponytail, sleepy half-closed eyes, a thin hand-rolled cigarette in the corner of his mouth with a tiny orange ember and a thin wisp of gray smoke, a dark green face mask pulled down around his neck like a scarf with long trailing ends, a matcha green ninja outfit with darker green trim, cream bandage wraps on his forearms and shins, black split-toe tabi shoes, a dark brown sash holding several kunai, a short straight ninjato with a black handle, slim agile build, about 4 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ④ 攻擊 `attack.png`
```
Same character as the reference image. Mid-attack: a quick reverse-grip ninjato slash toward the right, body low and lunging forward, a short sharp white pixel slash streak in front of the blade, side view facing right.
A cool, laid-back young male ninja: messy dark brown hair tied in a short ponytail, sleepy half-closed eyes, a thin hand-rolled cigarette in the corner of his mouth with a tiny orange ember and a thin wisp of gray smoke, a dark green face mask pulled down around his neck like a scarf with long trailing ends, a matcha green ninja outfit with darker green trim, cream bandage wraps on his forearms and shins, black split-toe tabi shoes, a dark brown sash holding several kunai, a short straight ninjato with a black handle, slim agile build, about 4 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ⑤ 受傷 `hurt.png`
```
Same character as the reference image. Getting hit: knocked backward, body bent, one eye shut in pain, the cigarette about to fall from his lips, side view facing right.
A cool, laid-back young male ninja: messy dark brown hair tied in a short ponytail, sleepy half-closed eyes, a thin hand-rolled cigarette in the corner of his mouth with a tiny orange ember and a thin wisp of gray smoke, a dark green face mask pulled down around his neck like a scarf with long trailing ends, a matcha green ninja outfit with darker green trim, cream bandage wraps on his forearms and shins, black split-toe tabi shoes, a dark brown sash holding several kunai, a short straight ninjato with a black handle, slim agile build, about 4 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ⑥ 施放技能 `skill.png`
```
Same character as the reference image. Special move "Ninja Art: Swift Slash": dashing forward at blinding speed, leaving two solid pale green silhouette afterimages behind him (solid colors, not transparent), two crossing sharp green and white slash streaks in front of him, a small puff of gray smoke at his feet, side view facing right.
A cool, laid-back young male ninja: messy dark brown hair tied in a short ponytail, sleepy half-closed eyes, a thin hand-rolled cigarette in the corner of his mouth with a tiny orange ember and a thin wisp of gray smoke, a dark green face mask pulled down around his neck like a scarf with long trailing ends, a matcha green ninja outfit with darker green trim, cream bandage wraps on his forearms and shins, black split-toe tabi shoes, a dark brown sash holding several kunai, a short straight ninjato with a black handle, slim agile build, about 4 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ⑦ 勝利 `victory.png`
```
Same character as the reference image. Victory pose: standing casually, holding the cigarette between two fingers and blowing out a ring of gray smoke, the other hand twirling a kunai, scarf ends fluttering, side view facing right.
A cool, laid-back young male ninja: messy dark brown hair tied in a short ponytail, sleepy half-closed eyes, a thin hand-rolled cigarette in the corner of his mouth with a tiny orange ember and a thin wisp of gray smoke, a dark green face mask pulled down around his neck like a scarf with long trailing ends, a matcha green ninja outfit with darker green trim, cream bandage wraps on his forearms and shins, black split-toe tabi shoes, a dark brown sash holding several kunai, a short straight ninjato with a black handle, slim agile build, about 4 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ⑧ 死亡 `death.png`
```
Same character as the reference image. Defeated: collapsed face down on the ground, head toward the right, ninjato dropped beside him, the cigarette lying on the ground with a last tiny wisp of smoke.
A cool, laid-back young male ninja: messy dark brown hair tied in a short ponytail, sleepy half-closed eyes, a thin hand-rolled cigarette in the corner of his mouth with a tiny orange ember and a thin wisp of gray smoke, a dark green face mask pulled down around his neck like a scarf with long trailing ends, a matcha green ninja outfit with darker green trim, cream bandage wraps on his forearms and shins, black split-toe tabi shoes, a dark brown sash holding several kunai, a short straight ninjato with a black handle, slim agile build, about 4 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ⑨ 天生技能圖示 `ninja_skill_passive`
```
Japanese 16-bit pixel art game skill icon, square, bold readable silhouette, clean 1-pixel dark outline, limited palette, centered, solid flat magenta background (#FF00FF), no text, no border, no frame.
Icon for "Twinkle Twinkle": a matcha green ninja silhouette dodging sideways with a pale afterimage, surrounded by small twinkling four-pointed white stars.
```

### ⑨ 主動技能圖示 `ninja_skill_active`
```
Japanese 16-bit pixel art game skill icon, square, bold readable silhouette, clean 1-pixel dark outline, limited palette, centered, solid flat magenta background (#FF00FF), no text, no border, no frame.
Icon for "Ninja Art: Swift Slash": a reverse-grip ninjato with two crossing green and white slash streaks and a small puff of gray smoke.
```
