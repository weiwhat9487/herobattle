"""產生寶物圖示、流派圖示、流派卡插圖的 Gemini 提示詞（docs/提示詞/）與 art_raw/各資料夾/sheets.json。
修改圖示描述就改這個檔案下面的清單，再執行：python3 tools/build_icon_prompts.py
"""
import os
ROOT='/home/claude/herobattle'
SPIRIT='a tiny pink fairy spirit (a round pink wisp with small wings and a cute face)'
TREASURE=[
('potion','生命藥水','a round glass potion bottle filled with glowing red liquid, a cork stopper and a small heart label'),
('vip','VIP卡','a shiny gold membership card with a crown emblem and sparkles'),
('deposit','定存基金','a pink piggy bank with a gold coin dropping into its slot and a small green sprout beside it'),
('chest','福利寶箱','an open wooden treasure chest overflowing with gold coins'),
('bloodgem','鮮血寶石','a blood red faceted gem with a drop of blood dripping from it and a few gold coins behind'),
('shelf','擴充置物架','a small wooden shelf with an extra plank being added and a green plus sign'),
('loser','我就爛','a crumpled white surrender flag lying on a small pile of gold coins'),
('bounty','賞金槍','a cartoon flintlock pistol with a gold sheriff star badge and a gold coin'),
('farmer','踏實農夫','a straw hat and a garden hoe with a sprout growing a gold coin'),
('shield','免死金牌','a golden imperial pardon tablet with a shield emblem, glowing'),
('blackcard','黑卡直達','a sleek black premium card with gold edges and a gold lightning bolt emblem'),
('gift','新手大禮包','a big gift box wrapped with a red ribbon bow and sparkles'),
('chainmail','鎖子甲','a steel chainmail shirt'),
('sword','勝利寶劍','a golden sword with a green laurel wreath around the hilt'),
('coupon','折價券','a paper coupon ticket with a dotted tear line, small scissors and a circular refresh arrow'),
('amulet','守護御守','a Japanese omamori charm, a red silk pouch tied with a gold knotted cord'),
('healgem','治癒寶石','a green faceted gem glowing with a small white plus sign'),
('bundle','包套折扣','three playing cards tied together with a ribbon and a small price tag'),
('reaper','死神契約','a dark rolled contract scroll sealed with a skull wax seal, a small scythe behind it'),
('regular','老顧客','a shopping bag with a heart on it and a gold star stamp'),
('bonus','激勵獎金','a red envelope with gold coins spilling out and a green upward arrow'),
('plate','大盤子','a big white dinner plate piled high with colorful cards'),
('loyalty','品牌忠誠','a paper loyalty stamp card with a grid of round red stamps, most of the circles stamped and one still empty'),
('monkey','猴子魔法','two small cartoon monkeys side by side casting magic with purple sparkles between their raised hands, one wearing a black pirate tricorn hat and the other wearing a red pirate bandana'),
('vampire','嗜血者','a sharp curved dagger dripping bright red blood drops from its blade'),
('paradise','親熱天堂','a pink romance novel book with a big pink heart on the cover showing two cartoon heads kissing, small hearts floating around it'),
('dice','大質變','one big white six-sided die with black pips, glowing with golden light rays bursting around it'),
('bitter','苦盡甘來','a bumpy green bitter melon lying next to a round bright orange tangerine with a green leaf'),
('thief','妙手神偷','a black shadow silhouette of a sneaky thief carrying a bulging cloth money sack with a gold coin symbol over his shoulder'),
('dca','定期定額','a few neat stacks of green banknotes with a small stock chart behind them showing a rising green zigzag line and an up arrow'),
]
FLOWS=[
('atk','普攻流','#669bbc 灰藍','two crossed swords, steel blue'),
('dodge','閃避流','#0466c8 藍','a blue wind swirl with a small feather and speed lines'),
('crit','暴擊流','#c1121f 紅','a red sharp explosion starburst'),
('heal','回復流','#ffb703 金黃','a golden yellow plus sign with a small heart'),
('skill','技能流','#0a9396 青綠','a teal magic star with small sparkles'),
('life','生命流','#fb8500 橘','a bold orange heart'),
('poison','中毒流','#6a994e 綠','a green poison drop with a tiny skull'),
('spirit','精靈流','#ffa5ab 粉紅', SPIRIT),
]
CARDS=[
('quickblade','快刀亂麻','普攻 傳說','a katana slashing so fast it leaves three overlapping blue slash arcs'),
('frenzy','越扁越爽','普攻 稀有','a fist punching rapidly, many motion-blurred fists and rising speed lines'),
('warcry','戰前怒吼','普攻 稀有','a warrior in a horned helmet shouting, big red sound wave rings'),
('sneak','偷扁','普攻 稀有','a hand holding a wooden club sneaking out from behind a bush'),
('atkup','攻擊提升','普攻','a sword with a big red upward arrow'),
('taunt','嘲諷減傷','普攻','a cartoon face sticking its tongue out mockingly above a broken sword'),
('atkleech','攻擊吸血','普攻＋回復','a sword with a red blood drop and a golden plus sign'),
('poisonblade','塗毒武器','普攻＋中毒','a dagger dripping green poison'),
('atkmana','攻擊充能','普攻＋技能','a sword with a glowing blue mana crystal on its hilt and blue sparks'),
('atklife','熱愛生命','普攻＋生命','a sword crossed over a big orange heart'),
('dodgeatk','攻擊閃躲','普攻＋閃避','a sword wrapped in a blue wind swirl with speed lines'),
('critatk','越打越暴','普攻＋暴擊','a sword striking a red starburst with a small upward arrow'),
('atkspirit','攻擊共享','普攻＋精靈',SPIRIT+' holding a little sword'),
('perfectdodge','完美閃避','閃避 傳說','a ninja silhouette dodging as an arrow passes through his blue afterimage and bounces back'),
('oil','戰前抹油','閃避 稀有','an oil can pouring shiny slippery oil drops with speed lines'),
('dodgehit','閃避偷扁','閃避 稀有','a boot kicking out from a blue dodge afterimage with an impact star'),
('veteran','老油條','閃避 稀有','a golden fried dough stick (Chinese youtiao) wearing cool sunglasses'),
('dodgeup','閃避精通','閃避','a winged boot with a blue upward arrow'),
('bind','綁手綁腳','閃避','a pair of boots tied together tightly with a rope knot'),
('dodgeheal','閃避回復','閃避＋回復','a blue wind swirl with a golden plus sign'),
('dodgepoison','閃避送毒','閃避＋中毒','a blue afterimage leaving behind a green poison cloud'),
('dodgemana','閃避回魔','閃避＋技能','a winged boot with a glowing blue mana crystal'),
('dodgelife','靈巧生命','閃避＋生命','a light feather floating next to an orange heart'),
('dodgecrit','閃避家暴','閃避＋暴擊','a fist punching out of a blue wind swirl into a red starburst'),
('dodgespirit','閃避共享','閃避＋精靈',SPIRIT+' dodging quickly with blue speed lines'),
('crittrap','暴擊陷阱','暴擊 傳說','a steel bear trap snapping shut with a big red critical starburst'),
('rage','戰前狂暴','暴擊 稀有','an angry red horned helmet with steam bursting out'),
('critdmg','暴擊傷害','暴擊 稀有','a red bullseye target with an arrow hitting dead center and an explosion'),
('critpct','生命暴擊','暴擊 稀有','a red starburst cracking an orange heart'),
('critup','暴擊訓練','暴擊','a red bullseye target with a red upward arrow'),
('critdown','減低暴擊','暴擊','a cracked red bullseye target with a downward arrow'),
('critheal','暴擊回復','暴擊＋回復','a red starburst with a golden plus sign'),
('critpoison','暴擊加毒','暴擊＋中毒','a red starburst splashing green poison drops'),
('critmana','暴擊充能','暴擊＋技能','a red starburst with a glowing blue mana crystal'),
('critlife','暴擊生命','暴擊＋生命','a red bullseye target with an orange heart at its center'),
('critspirit','狂暴精靈','暴擊＋精靈',SPIRIT+' with an angry face and a fiery red aura'),
('bigheal','治癒大法','回復 傳說','a huge golden pillar of holy light with a big golden plus sign and white angel feathers'),
('healhit','治癒攻擊','回復 稀有','a glowing golden plus sign firing a sharp beam of light'),
('vamp','吸血治癒','回復 稀有','a cute bat with vampire fangs holding a blood drop and a golden plus sign'),
('drain','敵減我增','回復 稀有','a golden plus sign growing bigger while a cracked heart shrinks, arrows between them'),
('regen','自然治癒','回復','a green leaf sprout surrounded by gentle golden sparkles and a small plus sign'),
('antiheal','不準回復','回復','a golden plus sign crossed out by a red prohibition sign'),
('healpoison','回復中毒','回復＋中毒','a golden plus sign dripping green poison'),
('skillheal','技能回復','回復＋技能','a teal magic star with a golden plus sign'),
('pctregen','生命回復','回復＋生命','an orange heart surrounded by a circular golden regeneration arrow'),
('spiritheal','精靈幫回','回復＋精靈',SPIRIT+' sprinkling golden healing sparkles'),
('precast','偷放技能','技能 傳說','a spellbook flying open on its own with teal magic bursting out, a small stopwatch beside it'),
('skillmana','技能回魔','技能 稀有','a teal magic star with blue mana crystals orbiting around it'),
('stun','暈暈的','技能 稀有','a dizzy cartoon head with spiral eyes, yellow stars and little birds circling it'),
('dmgmana','傷害衝能','技能 稀有','an impact starburst releasing blue mana sparks'),
('manaregen','魔力恢復','技能','a blue mana potion bottle with a circular arrow around it'),
('antimana','不准回魔','技能','a blue mana crystal crossed out by a red prohibition sign'),
('skillpoison','技能之毒','技能＋中毒','a teal magic circle with a big green poison skull rising from it'),
('lifemana','生命回魔','技能＋生命','an orange heart and a blue mana crystal joined together'),
('spiritskill','精靈增技','技能＋精靈',SPIRIT+' waving a teal magic wand with sparkles'),
('revive','想活下去','生命 傳說','a glowing orange phoenix feather rising from a small gravestone'),
('lifehit','生命攻擊','生命 稀有','an orange heart firing an orange beam like a cannon'),
('armor','硬漢裝甲','生命 稀有','a heavy steel breastplate armor with orange trim'),
('bulk','我是壯壯','生命 稀有','a giant flexing muscular arm with an orange glow'),
('hpup','生命提升','生命','an orange heart with a big upward arrow'),
('hpsteal','生命偷取','生命','a sneaky gloved hand stealing a small orange heart'),
('lifepoison','生命之毒','生命＋中毒','an orange heart with green poison dripping from it'),
('lifespirit','生命共享','生命＋精靈',SPIRIT+' hugging an orange heart'),
('dragon','大毒龍','中毒 傳說','a big green poison dragon head breathing toxic green breath'),
('toxiccoat','毒性外衣','中毒 稀有','a green hooded cloak oozing poison drips'),
('prepoison','中毒偷跑','中毒 稀有','a green poison drop wearing running shoes, dashing forward'),
('extrahit','非毒及傷','中毒 稀有','a fist punch with an extra impact star and a small green poison drop'),
('dot','持續下毒','中毒','a dropper dripping green poison drops steadily next to a small stopwatch'),
('antidote','中毒解藥','中毒','a white antidote bottle with a green cross, poison bubbles shrinking around it'),
('poisonspirit','毒精靈','中毒＋精靈',SPIRIT+' with a mischievous grin surrounded by green poison bubbles'),
('twin','雙子精靈','精靈 傳說','two tiny pink fairy spirits (round pink wisps with small wings and cute faces) holding hands, sparkles around them'),
('rescue','精靈救我','精靈 稀有',SPIRIT+' appearing from a glowing magic circle, reaching out to help'),
('spirithit','精靈海扁','精靈 稀有',SPIRIT+' throwing a punch with a big impact star'),
('spiritdeath','精靈抬棺','精靈 稀有','two tiny pink fairy spirits (round pink wisps with small wings and cute faces) carrying a small coffin on their shoulders'),
('spirittrain','精靈重訓','精靈',SPIRIT+' lifting a big dumbbell'),
('antispirit','痛扁精靈','精靈','a fist bonking '+SPIRIT+' on the head, a cartoon bump'),
]
UI=[
('btn_random','隨機','商店按鈕：隨機抽卡','a white six-sided dice with red pips, tumbling with small motion lines'),
('btn_lock','已鎖定','商店按鈕：鎖定中','a closed golden padlock, shiny and solid'),
('btn_unlock','鎖定（未鎖）','商店按鈕：未鎖定','an open silver padlock with its shackle unlocked and raised'),
('btn_refresh','刷新','商店按鈕：刷新','two curved blue arrows chasing each other in a circle, a refresh symbol'),
('gold','金幣','上方列：金幣','a shiny round gold coin with a star stamped in the middle'),
('life','生命','上方列：玩家生命','a bright red heart with a small white shine'),
('dmg','傷害值','上方列：傷害值','two crossed swords with a small red impact spark where they cross'),
('pause','暫停','上方按鈕：暫停','a pause symbol made of two thick vertical bars on a round blue button'),
('resume','繼續','上方按鈕：繼續（暫停中）','a play symbol, a thick right-pointing triangle on a round green button'),
('fast','快進','上方按鈕：快進','a fast-forward symbol, two thick right-pointing triangles on a round orange button'),
('settings','設定','上方按鈕：設定','a silver gear cog'),
('stat_atk','攻擊','戰鬥數值：攻擊力','a single upright steel sword with a red hilt'),
('stat_as','攻速','戰鬥數值：攻擊速度','a small yellow lightning bolt crossed with a sword, with speed lines'),
('stat_crit','暴擊','戰鬥數值：暴擊率','a red bullseye target with a sharp yellow star burst at its center'),
('stat_dodge','閃避','戰鬥數值：閃避率','a light blue feather with a small wind swirl'),
('trophy','冠軍獎盃','結算：第 1 名','a shiny golden trophy cup with two handles and a small star on it'),
('medal_silver','銀牌','結算：第 2 名','a silver medal with a blue ribbon and the number-free star emblem'),
('medal_bronze','銅牌','結算：第 3 名','a bronze medal with a red ribbon and a star emblem'),
('defeat','落敗','結算：第 4 名以後','a cracked grey stone shield with a broken sword lying across it'),
('streak','連勝','上方列：連勝火焰','a lively orange and yellow flame with a red outer edge and a small bright core, leaning slightly as if flickering'),
]
ICON_STYLE=("Japanese 16-bit pixel art {what}, SNES-era RPG style, bold readable silhouettes, clean 1-pixel dark outline, "
 "limited palette, flat cel shading with 2-3 tones, light from the top left, solid flat magenta background (#FF00FF), no text, no numbers, no border, no frame.")
GRID=("A 2x2 grid of four separate {what}s, all the same size and style, each centered in its own quarter of the image with plenty of empty magenta space around it; "
 "the icons must not touch or overlap.")
POS=['Top left','Top right','Bottom left','Bottom right']
def sheets(items, prefix, what, extra=''):
    out=[]
    for i in range(0,len(items),4):
        grp=items[i:i+4]; n=i//4+1
        lines=[GRID.format(what=what)]
        for p,it in zip(POS,grp): lines.append(f'{p}: {it[-1]}.')
        if len(grp)<4: lines.append('Leave the remaining quarters empty magenta.')
        lines.append(ICON_STYLE.format(what=what+'s')+extra)
        out.append((f'{prefix}_{n:02d}', grp, ' '.join(lines)))
    return out
def write(fn, title, intro, shs, single_what, cols, ex='potion'):
    L=[f'# {title}','',*intro,'','## 一次 4 個（建議）','']
    for name, grp, prompt in shs:
        L+=[f'### `{name}`：'+'、'.join(f'{g[1]}' for g in grp),'',
            '| 位置 | '+' | '.join(cols)+' |','|'+'---|'*(len(cols)+1)]
        for p,g in zip(['左上','右上','左下','右下'],grp): L.append(f'| {p} | '+' | '.join(str(x) for x in g[:len(cols)])+' |')
        L+=['','```',prompt,'```','']
    L+=['## 單張重做','',f'某一個不滿意時，用這個格式只重做那一個，檔名用表格的「ID」（例如 `{ex}.png`）。中括號的地方，換成上面那段提示詞裡對應位置（Top left／Top right…）後面的英文描述：','','```',
        ICON_STYLE.format(what=single_what)+'\n'+'A single centered '+single_what+': [英文描述].','```','']
    open(os.path.join(ROOT,'docs','提示詞',fn),'w',encoding='utf-8').write('\n'.join(L))
common_intro=['> 每段是一張圖，Gemini 會在一張圖裡畫 2×2 共 4 個，Claude 會切開、去背、轉成像素圖。',
 '> 生成後照每段標題的檔名上傳到 `art_raw/{dir}/`（例如 `{ex}.png`）。',
 '> 如果 4 個的位置畫錯（例如左上畫成了右上的東西），直接上傳也沒關係，跟 Claude 說哪個對哪個就好。']
# 寶物圖示表分組固定：前 22 個已畫好（treasure_01～06），新增的從 treasure_07 開始
t=sheets([(a,b,d) for a,b,d in TREASURE[:22]],'treasure','game item icon')
for k,(name,g,pr) in enumerate(sheets([(a,b,d) for a,b,d in TREASURE[22:]],'treasure','game item icon')):
    t.append((f'treasure_{7+k:02d}',g,pr))
write('寶物圖示.md',f'寶物圖示提示詞（{len(TREASURE)} 個）',[x.format(dir='treasure',ex='treasure_01') for x in common_intro]+['> 遊戲裡顯示為 32×32 的小圖示。'],
      [(n,[(g[0],g[1]) for g in grp],p) for n,grp,p in t],'game item icon',['ID','寶物'])
f=sheets([(a,b,c,d) for a,b,c,d in FLOWS],'flow','emblem icon',' Each emblem is a simple bold symbol that stays readable at a very small size.')
c=sheets([(a,b,r,d) for a,b,r,d in CARDS],'card','trading card illustration',' Each illustration is a single object or a tiny action scene, vivid and easy to read.')
write('流派圖示.md','流派圖示提示詞（8 個）',[x.format(dir='flow',ex='flow_01') for x in common_intro]+['> 顯示在卡片右上角和流派列表，很小（約 16～24 像素），所以要簡單好認。主色對應遊戲裡的流派顏色。'],
      [(n,[(g[0],g[1],g[2]) for g in grp],p) for n,grp,p in f],'emblem icon',['ID','流派','顏色'],'atk')
write('流派卡插圖.md','流派卡插圖提示詞（76 張）',[x.format(dir='card',ex='card_01') for x in common_intro]+
      ['> 這是卡片上方的插圖。卡框、卡名、說明文字、右上角流派圖示、依流派變色的卡色都由遊戲程式畫，所以插圖裡不要有文字和邊框。','> 精靈流相關的卡都用同一個「粉紅小精靈」造型，讓精靈看起來是同一種生物。'],
      [(n,[(g[0],g[1],g[2]) for g in grp],p) for n,grp,p in c],'trading card illustration',['ID','卡名','流派／稀有度'],'quickblade')
print(len(t),len(f),len(c))
# 介面圖示分組固定（已經畫好的圖示表不能因為新增圖示而改變內容）
UI_GROUPS=[UI[0:4],UI[4:8],UI[8:11],UI[11:15],UI[15:19],UI[19:20]]
u=[]
for gi,grp in enumerate(UI_GROUPS):
    for name,g,pr in sheets([(a,b,c2,d) for a,b,c2,d in grp],'ui','game interface button icon',' Each icon is a simple bold symbol that stays readable at a small size.'):
        u.append((f'ui_{gi+1:02d}',g,pr))
write('介面按鈕圖示.md','介面圖示提示詞（20 個）',[x.format(dir='ui',ex='ui_02') for x in common_intro]+
      ['> `ui_01`～`ui_04`：商店按鈕、上方列、戰鬥數值（都已完成）。`ui_05`：遊戲結束畫面的獎盃與獎牌（第 1、2、3 名與落敗，已完成）。`ui_06`：上方列的連勝火焰（只有 1 個，其他三格空著）。','> 「大盤子」按鈕直接用寶物的大盤子圖示，不用另外畫。'],
      [(n,[(g[0],g[1],g[2]) for g in grp],p) for n,grp,p in u],'game interface button icon',['ID','按鈕','用途'],'btn_random')
import json
for d,shs in (('treasure',t),('flow',f),('card',c),('ui',u)):
    os.makedirs(os.path.join(ROOT,'art_raw',d),exist_ok=True)
    sj = os.path.join(ROOT,'art_raw',d,'sheets.json')
    data = {n:[g[0] for g in grp] for n,grp,_ in shs}
    if os.path.exists(sj):   # 手動加的項目（例如滑鼠游標、教學按鈕）保留
        for k, v in json.load(open(sj, encoding='utf-8')).items(): data.setdefault(k, v)
    json.dump(data, open(sj,'w'), ensure_ascii=False, indent=1)
