"""從 design/流派.xlsx 產生流派卡資料（CARDS 與 FLOW_LEVEL_DESC），輸出貼到 js/data/cards.js。
新卡片需要在下方 V 對照表加上 id 與數值，並在 js/game.js 寫效果。供 Claude 使用。"""
import openpyxl, json, os
wb=openpyxl.load_workbook(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'design','流派.xlsx'))
ws=wb['流派卡片']
FL={'普攻流':'atk','閃避流':'dodge','暴擊流':'crit','回復流':'heal','技能流':'skill','生命流':'life','中毒流':'poison','精靈流':'spirit'}
RAR={'普通':'common','稀有':'rare','傳說':'legend'}
RENAME={'越戰越勇':'越扁越爽','免死金牌':'想活下去'}
# id and numeric values per card name
V={
'快刀亂麻':('quickblade',{'p':[0.4]}),
'越戰越勇':('frenzy',{'pct':[7.5,15,30],'max':[75,150,300]}),
'戰前怒吼':('warcry',{'v':[20,40,80]}),
'偷扁':('sneak',{'m':[1,2,3.5],'min':[15,30,60]}),
'攻擊提升':('atkup',{'v':[6,12,18,24,36]}),
'嘲諷減傷':('taunt',{'v':[4,8,12,16,24]}),
'攻擊吸血':('atkleech',{'v':[12,24,36,48,72]}),
'塗毒武器':('poisonblade',{'v':[3,6,9,12,18]}),
'攻擊充能':('atkmana',{'v':[1,2,3,4,6]}),
'熱愛生命':('atklife',{'v':[15,30,45,60,90]}),
'攻擊閃躲':('dodgeatk',{'v':[3,6,9,12,18],'cap':[12,24,36,48,72]}),
'越打越暴':('critatk',{'v':[3,6,9,12,18],'cap':[12,24,36,48,72]}),
'攻擊共享':('atkspirit',{'v':[4,8,12,16,24]}),
'完美閃避':('perfectdodge',{'p':[0.5]}),
'戰前抹油':('oil',{'v':[8,16,32]}),
'閃避偷扁':('dodgehit',{'v':[20,40,80]}),
'老油條':('veteran',{'v':[1,2,4],'max':[5,10,20]}),
'閃避精通':('dodgeup',{'v':[3,6,9,12,18]}),
'綁手綁腳':('bind',{'v':[2,4,6,8,12]}),
'閃避回復':('dodgeheal',{'v':[12,24,36,48,72]}),
'閃避送毒':('dodgepoison',{'v':[5,10,15,20,30]}),
'閃避回魔':('dodgemana',{'v':[2,4,6,8,12]}),
'靈巧生命':('dodgelife',{'v':[15,30,45,60,90]}),
'閃避家暴':('dodgecrit',{'m':[0.35,0.7,1.05,1.4,2.1],'min':[5,10,15,20,30]}),
'閃避共享':('dodgespirit',{'v':[5,10,15,20,30]}),
'暴擊陷阱':('crittrap',{'p':[0.3]}),
'戰前狂暴':('rage',{'v':[8,16,32]}),
'暴擊傷害':('critdmg',{'v':[20,40,80]}),
'生命暴擊':('critpct',{'v':[2,4,8]}),
'暴擊訓練':('critup',{'v':[3,6,9,12,18]}),
'減低暴擊':('critdown',{'v':[2,4,6,8,12]}),
'暴擊回復':('critheal',{'v':[12,24,36,48,72]}),
'暴擊加毒':('critpoison',{'v':[5,10,15,20,30]}),
'暴擊充能':('critmana',{'v':[2,4,6,8,12]}),
'暴擊生命':('critlife',{'v':[15,30,45,60,90]}),
'狂暴精靈':('critspirit',{'v':[5,10,15,20,30]}),
'治癒大法':('bigheal',{}),
'治癒攻擊':('healhit',{'v':[30,60,120]}),
'吸血治癒':('vamp',{'v':[20,40,80]}),
'敵減我增':('drain',{'v':[10,20,30]}),
'自然治癒':('regen',{'v':[8,16,24,32,48]}),
'不準回復':('antiheal',{'v':[7,14,21,28,42]}),
'回復中毒':('healpoison',{'v':[3,6,9,12,18]}),
'技能回復':('skillheal',{'v':[60,120,180,240,360]}),
'生命回復':('pctregen',{'v':[0.5,1,1.5,2,3]}),
'精靈幫回':('spiritheal',{'v':[18,36,54,72,108]}),
'偷放技能':('precast',{}),
'技能回魔':('skillmana',{'v':[1,2,4]}),
'暈暈的':('stun',{'v':[0.3,0.6,1.2]}),
'傷害衝能':('dmgmana',{'v':[1,2,4]}),
'魔力恢復':('manaregen',{'v':[1,2,3,4,6]}),
'不准回魔':('antimana',{'v':[7,14,21,28,42]}),
'技能之毒':('skillpoison',{'v':[20,40,60,80,120]}),
'生命回魔':('lifemana',{'v':[0.5,1,1.5,2,3],'cap':[7,14,21,28,42]}),
'精靈增技':('spiritskill',{'v':[12,24,36,48,72]}),
'免死金牌':('revive',{}),
'生命攻擊':('lifehit',{'v':[1.5,3,6]}),
'硬漢裝甲':('armor',{'v':[8,16,32]}),
'我是壯壯':('bulk',{'v':[0.5,1,2]}),
'生命提升':('hpup',{'v':[100,200,300,400,600]}),
'生命偷取':('hpsteal',{'v':[10,20,30,40,60],'cap':[60,120,180,240,360]}),
'生命之毒':('lifepoison',{'v':[0.6,1.2,1.8,2.4,3.6],'min':[1,1,1,1,2]}),
'生命共享':('lifespirit',{'v':[4,8,12,16,24]}),
'大毒龍':('dragon',{}),
'毒性外衣':('toxiccoat',{'v':[4,8,16]}),
'中毒偷跑':('prepoison',{'v':[75,150,300]}),
'非毒及傷':('extrahit',{'v':[20,40,80]}),
'持續下毒':('dot',{'v':[6,12,18,24,36]}),
'中毒解藥':('antidote',{'v':[7,14,21,28,42]}),
'毒精靈':('poisonspirit',{'v':[9,18,27,36,54]}),
'雙子精靈':('twin',{}),
'精靈救我':('rescue',{'v':[1,2,3]}),
'精靈海扁':('spirithit',{'v':[50,100,200]}),
'精靈抬棺':('spiritdeath',{'v':[50,100,200],'pct':[15,30,60]}),
'精靈重訓':('spirittrain',{'v':[150,300,450,600,900]}),
'痛扁精靈':('antispirit',{'v':[7,14,21,28,42]}),
}
cards=[]
for r in list(ws.iter_rows(values_only=True))[1:]:
    if not r[0]: continue
    f1,f2,name,rar=r[0],r[1],r[2],r[3]
    descs=[d for d in r[4:9] if d]
    cid,vals=V[name]
    nm=RENAME.get(name,name)
    if name=='治癒攻擊':
        descs=['每次回復生命時，30%機率對敵人造成30點傷害(無法閃避)','每次回復生命時，30%機率對敵人造成60點傷害(無法閃避)','每次回復生命時，30%機率對敵人造成120點傷害(無法閃避)']
    descs=[d.replace('生命','血量') if True else d for d in descs]
    flows=[FL[f1]]+([FL[f2]] if f2 else [])
    cards.append(dict(id=cid,name=nm,rarity=RAR[rar],flows=flows,desc=descs,**vals))
ids=[c['id'] for c in cards]; assert len(ids)==len(set(ids))==76, len(ids)
ws2=wb['流派等級']
lv=[]
for r in list(ws2.iter_rows(values_only=True))[1:]:
    lv.append((FL[r[0]],[x.replace('生命','血量') for x in r[1:5]]))
js='const CARDS = [\n'+',\n'.join('  '+json.dumps(c,ensure_ascii=False) for c in cards)+'\n];\n'
js+='const FLOW_LEVEL_DESC = '+json.dumps(dict(lv),ensure_ascii=False)+';\n'
print(js)
print(len(cards)); print(js[:600])
