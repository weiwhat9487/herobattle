# 魔法破壞者（`breaker`）完整提示詞

> 由 `tools/build_prompts.py` 從美術風格指南自動產生，請不要直接修改這個檔案。
> 每段都已經組好（動作＋角色描述＋共用風格），按右上角複製按鈕直接貼給 Gemini。
> 除了設定圖以外，每張都要附上這隻角色的設定圖；設定圖本身附男刀的立繪當畫風參考。

## 角色設定

- 定位：普攻流＋閃避流，閃避率最高（22），每次普攻命中都會削減敵人魔力（天生技能「消消達人」），主動技能「能量轟擊」是一記能量重擊
- 外型（原創）：瘦高、動作優雅的「破魔師」，專門打碎別人的魔法陣。銀灰色側分短髮、細長的眼睛＋從容的淺笑、一邊戴單片眼鏡；深藍紫色的長版燕尾外套，內襯和衣擺上有像碎玻璃般裂開的符文花紋、白色高領襯衫、黑色手套、細長黑褲和尖頭短靴；武器是一根銀頭手杖，杖頭敲到的地方會出現碎裂的藍色魔法陣碎片
- 主色：深藍紫、銀、黑；點綴色：冰藍（碎裂的魔法陣）
- 這是依技能另外設計的原創造型，不是參考特定作品的角色

## 提示詞

### ① 角色設定圖 `breaker_sheet`（附男刀立繪當畫風參考）
```
Character design reference sheet of a new character in three standing poses side by side: front view, side view facing right, back view. Neutral standing pose, leaning lightly on his cane. Match the art style and pixel density of the reference image, but this is a different character.
A tall, slender and graceful spell-breaker: short silver-gray side-parted hair, narrow eyes with a calm faint smile, a monocle over one eye, a long dark indigo tailcoat whose lining and hem are patterned with cracked, shattered-glass rune lines, a white high-collared shirt, black gloves, slim black pants and pointed ankle boots, wielding a slim black cane with a silver head; wherever the cane strikes, icy blue magic circle fragments shatter apart. About 4 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ② 立繪 `breaker_portrait`
```
Same character as the reference image. Elegant full-body pose for a character select screen: one hand resting on top of the cane, the other adjusting his monocle, a cracked icy blue magic circle shattering behind him, calm smile, slight 3/4 view facing right.
A tall, slender and graceful spell-breaker: short silver-gray side-parted hair, narrow eyes with a calm faint smile, a monocle over one eye, a long dark indigo tailcoat whose lining and hem are patterned with cracked, shattered-glass rune lines, a white high-collared shirt, black gloves, slim black pants and pointed ankle boots, wielding a slim black cane with a silver head; wherever the cane strikes, icy blue magic circle fragments shatter apart. About 4 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ③ 待機 `breaker_idle`
```
Same character as the reference image. Battle-ready idle stance, side view facing right, light on his feet like a fencer, the cane held forward like a rapier, calm smile.
A tall, slender and graceful spell-breaker: short silver-gray side-parted hair, narrow eyes with a calm faint smile, a monocle over one eye, a long dark indigo tailcoat whose lining and hem are patterned with cracked, shattered-glass rune lines, a white high-collared shirt, black gloves, slim black pants and pointed ankle boots, wielding a slim black cane with a silver head; wherever the cane strikes, icy blue magic circle fragments shatter apart. About 4 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ④ 攻擊 `breaker_attack`
```
Same character as the reference image. Mid-attack: a quick fencing-style cane thrust toward the right, a small icy blue magic circle cracking apart at the tip, side view facing right.
A tall, slender and graceful spell-breaker: short silver-gray side-parted hair, narrow eyes with a calm faint smile, a monocle over one eye, a long dark indigo tailcoat whose lining and hem are patterned with cracked, shattered-glass rune lines, a white high-collared shirt, black gloves, slim black pants and pointed ankle boots, wielding a slim black cane with a silver head; wherever the cane strikes, icy blue magic circle fragments shatter apart. About 4 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ⑤ 受傷 `breaker_hurt`
```
Same character as the reference image. Getting hit: leaning back gracefully to absorb the blow, monocle swinging on its chain, one eye shut, side view facing right.
A tall, slender and graceful spell-breaker: short silver-gray side-parted hair, narrow eyes with a calm faint smile, a monocle over one eye, a long dark indigo tailcoat whose lining and hem are patterned with cracked, shattered-glass rune lines, a white high-collared shirt, black gloves, slim black pants and pointed ankle boots, wielding a slim black cane with a silver head; wherever the cane strikes, icy blue magic circle fragments shatter apart. About 4 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ⑥ 施放技能 `breaker_skill`（主動技能「能量轟擊」）
```
Same character as the reference image. Special move "Energy Blast": thrusting the cane forward as a dense beam of icy blue energy bursts out toward the right, shattered magic circle shards flying everywhere, tailcoat billowing, side view facing right.
A tall, slender and graceful spell-breaker: short silver-gray side-parted hair, narrow eyes with a calm faint smile, a monocle over one eye, a long dark indigo tailcoat whose lining and hem are patterned with cracked, shattered-glass rune lines, a white high-collared shirt, black gloves, slim black pants and pointed ankle boots, wielding a slim black cane with a silver head; wherever the cane strikes, icy blue magic circle fragments shatter apart. About 4 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ⑦ 勝利 `breaker_victory`
```
Same character as the reference image. Victory pose: twirling the cane and taking a polite theatrical bow, one hand on his chest, side view facing right.
A tall, slender and graceful spell-breaker: short silver-gray side-parted hair, narrow eyes with a calm faint smile, a monocle over one eye, a long dark indigo tailcoat whose lining and hem are patterned with cracked, shattered-glass rune lines, a white high-collared shirt, black gloves, slim black pants and pointed ankle boots, wielding a slim black cane with a silver head; wherever the cane strikes, icy blue magic circle fragments shatter apart. About 4 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ⑧ 死亡 `breaker_death`
```
Same character as the reference image. Defeated: collapsed on his side on the ground, monocle fallen off, the cane dropped beside him with a few faint blue shards, head toward the right.
A tall, slender and graceful spell-breaker: short silver-gray side-parted hair, narrow eyes with a calm faint smile, a monocle over one eye, a long dark indigo tailcoat whose lining and hem are patterned with cracked, shattered-glass rune lines, a white high-collared shirt, black gloves, slim black pants and pointed ankle boots, wielding a slim black cane with a silver head; wherever the cane strikes, icy blue magic circle fragments shatter apart. About 4 heads tall.
Japanese 16-bit pixel art, SNES-era JRPG sprite style, crisp visible pixels, clean 1-pixel dark outline, limited palette of about 24 colors, flat cel shading with 2-3 tones, light from the top left. Full body, character centered, whole body visible with no cropping. Solid flat magenta background (#FF00FF), no shadow on the background, no scenery, no text, no UI, no border.
```

### ⑨ 天生技能圖示 `breaker_skill_passive`
```
Japanese 16-bit pixel art game skill icon, square, bold readable silhouette, clean 1-pixel dark outline, limited palette, centered, solid flat magenta background (#FF00FF), no text, no border, no frame.
Icon for "Erase Master": a blue mana orb cracking apart with a white eraser-like streak across it.
```

### ⑨ 主動技能圖示 `breaker_skill_active`
```
Japanese 16-bit pixel art game skill icon, square, bold readable silhouette, clean 1-pixel dark outline, limited palette, centered, solid flat magenta background (#FF00FF), no text, no border, no frame.
Icon for "Energy Blast": a silver-headed black cane firing an icy blue energy beam through a shattered magic circle.
```
