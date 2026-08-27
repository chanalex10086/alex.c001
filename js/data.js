// data.js — 东西方哲学每日问题库
// 每条: id, q(主问), tradition('W'西方/'E'东方), philosopher, school, hint(引导提示)
window.PHILOSOPHY = {
  questions: [
    // ===== 西方 / Western =====
    { id: 'w01', q: '未经审视的人生不值得过。', tradition: 'W', philosopher: '苏格拉底', school: '古希腊·理性主义', hint: '今天,你审视了自己的哪一件事?' },
    { id: 'w02', q: '认识你自己。', tradition: 'W', philosopher: '苏格拉底 / 德尔斐神谕', school: '古希腊', hint: '你身上哪一面,是你尚未真正了解的?' },
    { id: 'w03', q: '人是万物的尺度。', tradition: 'W', philosopher: '普罗泰戈拉', school: '智者学派', hint: '你的"尺度"由谁定义?是时尚、舆论,还是你内心?' },
    { id: 'w04', q: '囚徒只见洞壁上的影子,误以为那是真实。', tradition: 'W', philosopher: '柏拉图', school: '理念论', hint: '你生活里,什么是你信以为真的"影子"?' },
    { id: 'w05', q: '幸福是合于德性的实现活动。', tradition: 'W', philosopher: '亚里士多德', school: '逍遥学派', hint: '今天哪一种行动,让你感到自己正在"成为"幸福?' },
    { id: 'w06', q: '人天生是政治的动物。', tradition: 'W', philosopher: '亚里士多德', school: '古希腊', hint: '在所属的群体中,你扮演着什么角色?它是否还合适?' },
    { id: 'w07', q: '区分能控制的与不能控制的,只在意前者。', tradition: 'W', philosopher: '爱比克泰德', school: '斯多葛', hint: '今天,有什么在你控制之内,又有什么在你控制之外?' },
    { id: 'w08', q: '不要想象会失去的众多,而要思量此刻能保留的。', tradition: 'W', philosopher: '马可·奥勒留', school: '斯多葛', hint: '你正在逃避的"当下",藏着什么?' },
    { id: 'w09', q: '我思故我在。', tradition: 'W', philosopher: '笛卡尔', school: '理性主义', hint: '什么样的念头,最能证明"你"此刻存在?' },
    { id: 'w10', q: '自由是对必然的认识。', tradition: 'W', philosopher: '斯宾诺莎', school: '理性主义', hint: '你正在抗拒哪一种"必然"?理解它能否带来自由?' },
    { id: 'w11', q: '习惯是人生的伟大指南。', tradition: 'W', philosopher: '休谟', school: '经验主义', hint: '哪一个习惯,正在悄无声息地塑造你?' },
    { id: 'w12', q: '要按照你愿意它成为普遍法则的准则行动。', tradition: 'W', philosopher: '康德', school: '批判哲学', hint: '你今日的某个行为,能成为人人仿效的普遍法则吗?' },
    { id: 'w13', q: '人是目的,绝非手段。', tradition: 'W', philosopher: '康德', school: '批判哲学', hint: '今天,你把谁当成了"手段"而非"目的"?' },
    { id: 'w14', q: '凡是合理的都是现实的,凡是现实的都是合理的。', tradition: 'W', philosopher: '黑格尔', school: '德国唯心论', hint: '你正试图否定哪种"现实"?它是否也暗藏合理性?' },
    { id: 'w15', q: '人生在痛苦与无聊之间摆荡。', tradition: 'W', philosopher: '叔本华', school: '唯意志论', hint: '此刻你身处哪一端?你能找到第三条路吗?' },
    { id: 'w16', q: '重复,是回忆向前。', tradition: 'W', philosopher: '克尔凯郭尔', school: '存在主义', hint: '你在重复什么?这重复是否也是新的成长?' },
    { id: 'w17', q: '上帝已死——你必须成为你自己。', tradition: 'W', philosopher: '尼采', school: '生命哲学', hint: '是什么让你迟迟未能"成为自己"?' },
    { id: 'w18', q: '存在先于本质。', tradition: 'W', philosopher: '萨特', school: '存在主义', hint: '你正在为"我天生如此"寻找怎样的借口?' },
    { id: 'w19', q: '必须想象西西弗斯是幸福的。', tradition: 'W', philosopher: '加缪', school: '荒诞哲学', hint: '你的"石头"是什么?你能带着何种态度推向山顶?' },
    { id: 'w20', q: '他者的面容向我发出伦理的召唤。', tradition: 'W', philosopher: '列维纳斯', school: '现象学伦理', hint: '谁的面容,此刻正召唤着你的责任?' },

    // ===== 东方 / Eastern =====
    { id: 'e01', q: '学而时习之,不亦说乎?', tradition: 'E', philosopher: '孔子', school: '儒家', hint: '你今日"习"了何事?它是喜悦,还是负担?' },
    { id: 'e02', q: '吾日三省吾身。', tradition: 'E', philosopher: '曾子', school: '儒家', hint: '若今日三省,你最该省的是哪一省?' },
    { id: 'e03', q: '己所不欲,勿施于人。', tradition: 'E', philosopher: '孔子', school: '儒家', hint: '你可曾,把自己不愿承受的,加诸他人?' },
    { id: 'e04', q: '仁者爱人。', tradition: 'E', philosopher: '孔子', school: '儒家', hint: '今日,你如何向具体的人表达"仁"?' },
    { id: 'e05', q: '道可道,非常道。', tradition: 'E', philosopher: '老子', school: '道家', hint: '你执着的哪一个"名",恰恰遮蔽了真相?' },
    { id: 'e06', q: '上善若水,水善利万物而不争。', tradition: 'E', philosopher: '老子', school: '道家', hint: '你能否,在所争之处,像水一样处下?' },
    { id: 'e07', q: '知人者智,自知者明。', tradition: 'E', philosopher: '老子', school: '道家', hint: '你"不自知"的那一面,是什么?' },
    { id: 'e08', q: '不知周之梦为胡蝶与,胡蝶之梦为周与?', tradition: 'E', philosopher: '庄子', school: '道家', hint: '你凭什么,确知此刻不是一场梦?' },
    { id: 'e09', q: '人皆知有用之用,而莫知无用之用。', tradition: 'E', philosopher: '庄子', school: '道家', hint: '你的"无用",带来了怎样的"用"?' },
    { id: 'e10', q: '行有不得者,皆反求诸己。', tradition: 'E', philosopher: '孟子', school: '儒家', hint: '事未成,你应向自己反求什么?' },
    { id: 'e11', q: '性者,本始材朴;伪者,文理隆盛。', tradition: 'E', philosopher: '荀子', school: '儒家', hint: '你今日"修养(伪)"了哪一处本性?' },
    { id: 'e12', q: '一切有为法,如梦幻泡影。', tradition: 'E', philosopher: '佛陀', school: '佛家', hint: '你执着的哪一个"相",本是泡影?' },
    { id: 'e13', q: '正见、正思、正语、正业。', tradition: 'E', philosopher: '佛陀', school: '佛家·八正道', hint: '你的"正见",此刻应是什么?' },
    { id: 'e14', q: '知是行的主意,行是知的工夫;知行本合一。', tradition: 'E', philosopher: '王阳明', school: '心学', hint: '你"知而不行"的,是哪一件事?' },
    { id: 'e15', q: '格物以致其知。', tradition: 'E', philosopher: '朱熹', school: '理学', hint: '你今日"格"了何物?所得何知?' },
    { id: 'e16', q: '法不阿贵,绳不挠曲。', tradition: 'E', philosopher: '韩非', school: '法家', hint: '你今日默默接受了哪一种"不公"?' },
    { id: 'e17', q: '中庸之为德也,其至矣乎。', tradition: 'E', philosopher: '子思', school: '儒家', hint: '哪一件事,你走向了"过"或"不及"?' },
    { id: 'e18', q: '喜怒哀乐之未发,谓之中;发而皆中节,谓之和。', tradition: 'E', philosopher: '子思', school: '儒家·中庸', hint: '你今日的情,可"中节"否?' }
  ],

  // 作答时可选择的"思想之镜"——以某种哲学视角作答
  lenses: [
    { id: 'stoic', label: '斯多葛', tradition: 'W', desc: '聚焦可控之事,平静接受不可控' },
    { id: 'existential', label: '存在主义', tradition: 'W', desc: '在荒诞中自己赋予意义' },
    { id: 'rational', label: '理性主义', tradition: 'W', desc: '以理性与逻辑推演' },
    { id: 'confucian', label: '儒家', tradition: 'E', desc: '反求诸己,行于伦常' },
    { id: 'taoist', label: '道家', tradition: 'E', desc: '顺自然,处下,无为' },
    { id: 'buddhist', label: '佛家', tradition: 'E', desc: '观照执念,离相' },
    { id: 'own', label: '我之见', tradition: 'N', desc: '不预设学派,以本心作答' }
  ],

  // 哲学家简注(用于卡片展示)
  thinkers: {
    '苏格拉底': '雅典,以"诘问法"催生真知,饮鸩而终。',
    '柏拉图': '雅典,理念论与《理想国》之作者。',
    '亚里士多德': '逍遥学派,逻辑与中道之奠基者。',
    '爱比克泰德': '斯多葛,区分"在我权内"与"不在"。'
  }
};

// 按日期确定今日问题(稳定,同一天总是同一题)
window.PHILOSOPHY.getTodayIndex = function () {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((now - start) / 86400000);
  return dayOfYear % this.questions.length;
};
window.PHILOSOPHY.getToday = function () {
  return this.questions[this.getTodayIndex()];
};
