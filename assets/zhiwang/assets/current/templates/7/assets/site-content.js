(() => {
  "use strict";

  const image = (name) => `assets/images/${name}`;
  const heroImage = image("youjia-home.webp");
  const squareImages = Array.from({ length: 6 }, (_, index) => image(`youjia-home-${index + 1}.webp`));

  const categories = [
    { name: "沙发", en: "SOFA", image: squareImages[0], note: "三人沙发、单人沙发与脚踏" },
    { name: "桌几", en: "TABLE", image: squareImages[2], note: "餐桌、书桌、茶几与边几" },
    { name: "椅凳", en: "CHAIR", image: squareImages[1], note: "餐椅、休闲椅与换鞋凳" },
    { name: "床具", en: "BED", image: squareImages[3], note: "实木床、床头柜与床尾凳" },
    { name: "柜架收纳", en: "STORAGE", image: squareImages[4], note: "衣柜、餐边柜、书架与玄关柜" }
  ];

  const products = [
    { slug: "offering-01", name: "栖云布艺三人沙发", category: "沙发", price: "¥ 8,680 起", image: squareImages[0], badge: "热销款", subtitle: "220cm 宽三人位，可拆洗布套", lead: "坐深 58cm，盘腿坐或午休都够用。扶手做窄，三人位不占过多墙面，适合 20—35㎡ 的客厅。", facts: [{ label: "主要材质", value: "白蜡木实木框架、35D 高回弹海绵、棉麻混纺面料" }, { label: "产品尺寸", value: "宽 2200 × 深 920 × 高 780 mm；坐高 420 mm" }, { label: "可选颜色", value: "亚麻白、暖灰、松针绿" }, { label: "配送时间", value: "现货及定制周期不同，请联系客服查询所在城市库存" }], details: [{ label: "01 · 适用场景", title: "适合谁、用在哪里", body: "坐深 58cm，盘腿坐或午休都够用。扶手做窄，三人位不占过多墙面，适合 20—35㎡ 的客厅。" }, { label: "02 · 核心特点", title: "具体解决什么问题", body: "坐垫软硬适中，靠包可自由调整；沙发底部离地 15cm，扫地机器人可以正常通过。" }, { label: "03 · 使用维护", title: "日常怎么使用和维护", body: "布套按洗标清洗，木框用拧干的软布擦拭；请避免长期暴晒和靠近暖气。" }, { label: "04 · 购买提醒", title: "确定前请确认", body: "请结合现场条件、交付范围与客户实际需求，向客服确认适配性和最终方案。" }] },
    { slug: "offering-02", name: "岚屿实木休闲椅", category: "椅凳", price: "¥ 2,480 起", image: squareImages[1], badge: "人气单品", subtitle: "高靠背承托，适合阅读和小憩", lead: "105° 微倾靠背贴合腰背，扶手高度自然，久坐不容易累。可放在客厅、书房或卧室窗边。", facts: [{ label: "主要材质", value: "黑胡桃木实木框架、高回弹海绵、涤棉面料" }, { label: "产品尺寸", value: "宽 720 × 深 760 × 高 790 mm；坐高 430 mm" }, { label: "可选颜色", value: "胡桃木色、烟棕色" }, { label: "配送时间", value: "现货及定制周期不同，请联系客服查询所在城市库存" }], details: [{ label: "01 · 适用场景", title: "适合谁、用在哪里", body: "105° 微倾靠背贴合腰背，扶手高度自然，久坐不容易累。可放在客厅、书房或卧室窗边。" }, { label: "02 · 核心特点", title: "具体解决什么问题", body: "椅背和扶手采用圆角打磨，座包可拆卸清洁；四脚结构稳固，日常起身更省力。" }, { label: "03 · 使用维护", title: "日常怎么使用和维护", body: "用吸尘器软毛刷清理座包；实木部分用软布顺着木纹擦拭，避免湿布长时间覆盖。" }, { label: "04 · 购买提醒", title: "确定前请确认", body: "请结合现场条件、交付范围与客户实际需求，向客服确认适配性和最终方案。" }] },
    { slug: "offering-03", name: "川页白橡木餐桌", category: "桌几", price: "¥ 5,960 起", image: squareImages[2], badge: "新品", subtitle: "160cm 大桌面，4—6 人用餐刚刚好", lead: "桌腿向内收，四边都能坐人；圆角桌面减少磕碰，日常吃饭、办公和孩子写作业都能兼顾。", facts: [{ label: "主要材质", value: "北美白橡木、水性木器漆、金属连接件" }, { label: "产品尺寸", value: "宽 1600 × 深 800 × 高 750 mm" }, { label: "可选颜色", value: "原木色、深茶色" }, { label: "配送时间", value: "现货及定制周期不同，请联系客服查询所在城市库存" }], details: [{ label: "01 · 适用场景", title: "适合谁、用在哪里", body: "桌腿向内收，四边都能坐人；圆角桌面减少磕碰，日常吃饭、办公和孩子写作业都能兼顾。" }, { label: "02 · 核心特点", title: "具体解决什么问题", body: "桌面厚 28mm，长边下方增加加固结构；800mm 桌深可容纳对坐餐具，中间还能放汤锅。" }, { label: "03 · 使用维护", title: "日常怎么使用和维护", body: "热锅请使用隔热垫，水渍及时擦干。避免使用酒精、强碱或带磨砂颗粒的清洁剂。" }, { label: "04 · 购买提醒", title: "确定前请确认", body: "请结合现场条件、交付范围与客户实际需求，向客服确认适配性和最终方案。" }] },
    { slug: "offering-04", name: "茶山樱桃木边几", category: "桌几", price: "¥ 1,280 起", image: squareImages[4], badge: "小户型推荐", subtitle: "窄边几不挡过道，沙发床头都能放", lead: "上层放水杯和台灯，下层收书和遥控器。36cm 的进深适合放在沙发侧面，也能当床头柜使用。", facts: [{ label: "主要材质", value: "北美樱桃木、黄铜防滑脚垫" }, { label: "产品尺寸", value: "宽 460 × 深 360 × 高 520 mm" }, { label: "可选颜色", value: "樱桃木本色" }, { label: "配送时间", value: "现货及定制周期不同，请联系客服查询所在城市库存" }], details: [{ label: "01 · 适用场景", title: "适合谁、用在哪里", body: "上层放水杯和台灯，下层收书和遥控器。36cm 的进深适合放在沙发侧面，也能当床头柜使用。" }, { label: "02 · 核心特点", title: "具体解决什么问题", body: "边角全部倒圆，下层隔板离地适中；整件重量轻，一个人就能挪动位置。" }, { label: "03 · 使用维护", title: "日常怎么使用和维护", body: "樱桃木会随使用逐渐变深，属于正常色泽变化。请避免局部长时间遮挡或阳光直晒。" }, { label: "04 · 购买提醒", title: "确定前请确认", body: "请结合现场条件、交付范围与客户实际需求，向客服确认适配性和最终方案。" }] },
    { slug: "offering-05", name: "向晚黑胡桃木双人床", category: "床具", price: "¥ 6,280 起", image: squareImages[3], badge: "静音结构", subtitle: "斜靠床头，睡前看书更舒服", lead: "床头板微微后倾，倚靠时更贴合背部。加厚中撑和静音连接件减少翻身异响，床底方便日常清洁。", facts: [{ label: "主要材质", value: "黑胡桃木实木框架、榉木排骨架、金属连接件" }, { label: "产品尺寸", value: "适配 1800 × 2000 mm 床垫；外径宽 1860 × 长 2100 mm" }, { label: "可选颜色", value: "胡桃木色" }, { label: "配送时间", value: "现货及定制周期不同，请联系客服查询所在城市库存" }], details: [{ label: "01 · 适用场景", title: "适合谁、用在哪里", body: "床头板微微后倾，倚靠时更贴合背部。加厚中撑和静音连接件减少翻身异响，床底方便日常清洁。" }, { label: "02 · 核心特点", title: "具体解决什么问题", body: "排骨架间距小于 6cm，中部增加支撑脚；床沿圆角处理，夜间走动不易磕碰。" }, { label: "03 · 使用维护", title: "日常怎么使用和维护", body: "每半年检查并拧紧一次连接件。移动床体时请整体抬起，不要在地面直接拖动。" }, { label: "04 · 购买提醒", title: "确定前请确认", body: "请结合现场条件、交付范围与客户实际需求，向客服确认适配性和最终方案。" }] },
    { slug: "offering-06", name: "木格推拉门衣柜", category: "柜架收纳", price: "¥ 11,800 起", image: squareImages[3], badge: "支持定制", subtitle: "推拉门不占过道，内部按习惯分区", lead: "长衣、短衣、叠放、抽屉和换季区可以重新组合。推拉门打开时不占床边空间，适合面积有限的卧室。", facts: [{ label: "主要材质", value: "橡木饰面、桦木多层板、铝合金静音滑轨" }, { label: "产品尺寸", value: "参考宽 2400 × 深 600 × 高 2400 mm；可按墙面调整" }, { label: "可选颜色", value: "浅橡木色、深茶色" }, { label: "配送时间", value: "现货及定制周期不同，请联系客服查询所在城市库存" }], details: [{ label: "01 · 适用场景", title: "适合谁、用在哪里", body: "长衣、短衣、叠放、抽屉和换季区可以重新组合。推拉门打开时不占床边空间，适合面积有限的卧室。" }, { label: "02 · 核心特点", title: "具体解决什么问题", body: "挂衣区高度可调整，抽屉配缓冲导轨；柜体靠墙位置预留踢脚线和插座避让。" }, { label: "03 · 使用维护", title: "日常怎么使用和维护", body: "定期清理滑轨灰尘，避免柜内长期潮湿。定制前需复核墙面、地面和顶面尺寸。" }, { label: "04 · 购买提醒", title: "确定前请确认", body: "请结合现场条件、交付范围与客户实际需求，向客服确认适配性和最终方案。" }] },
    { slug: "offering-07", name: "窗畔白橡木书桌", category: "桌几", price: "¥ 3,260 起", image: squareImages[1], badge: "新品", subtitle: "56cm 浅进深，卧室也能放下工作位", lead: "桌面够放笔记本电脑和常用资料，进深不会过多占用房间。背部带理线孔，充电线不再堆在桌面。", facts: [{ label: "主要材质", value: "北美白橡木、榉木抽屉、亚麻理线带" }, { label: "产品尺寸", value: "宽 1200 × 深 560 × 高 750 mm" }, { label: "可选颜色", value: "原木色" }, { label: "配送时间", value: "现货及定制周期不同，请联系客服查询所在城市库存" }], details: [{ label: "01 · 适用场景", title: "适合谁、用在哪里", body: "桌面够放笔记本电脑和常用资料，进深不会过多占用房间。背部带理线孔，充电线不再堆在桌面。" }, { label: "02 · 核心特点", title: "具体解决什么问题", body: "右侧浅抽屉收纳文具，桌下留足腿部空间；120cm 宽度适合一人办公或学习。" }, { label: "03 · 使用维护", title: "日常怎么使用和维护", body: "显示器和台灯底部建议加软垫。桌面有水渍时及时擦干，避免尖锐物直接划擦。" }, { label: "04 · 购买提醒", title: "确定前请确认", body: "请结合现场条件、交付范围与客户实际需求，向客服确认适配性和最终方案。" }] },
    { slug: "offering-08", name: "序列玻璃餐边柜", category: "柜架收纳", price: "¥ 7,480 起", image: squareImages[2], badge: "收纳推荐", subtitle: "常用杯盘看得见，零碎物品藏得住", lead: "上层玻璃门适合放杯盘和收藏，下层柜门收纳囤货与小家电。42cm 进深兼顾容量，也不挤占餐厅过道。", facts: [{ label: "主要材质", value: "黑胡桃木、长虹玻璃、桦木多层板" }, { label: "产品尺寸", value: "宽 1800 × 深 420 × 高 1900 mm" }, { label: "可选颜色", value: "胡桃木色" }, { label: "配送时间", value: "现货及定制周期不同，请联系客服查询所在城市库存" }], details: [{ label: "01 · 适用场景", title: "适合谁、用在哪里", body: "上层玻璃门适合放杯盘和收藏，下层柜门收纳囤货与小家电。42cm 进深兼顾容量，也不挤占餐厅过道。" }, { label: "02 · 核心特点", title: "具体解决什么问题", body: "活动层板可按器皿高度调整，台面预留咖啡机和饮水机位置；柜门配缓冲铰链。" }, { label: "03 · 使用维护", title: "日常怎么使用和维护", body: "玻璃用中性清洁剂擦拭，避免重物集中堆放在单块层板上。高柜安装时必须固定到墙面。" }, { label: "04 · 购买提醒", title: "确定前请确认", body: "请结合现场条件、交付范围与客户实际需求，向客服确认适配性和最终方案。" }] },
    { slug: "offering-09", name: "留白实木书架", category: "柜架收纳", price: "¥ 1,860 起", image: squareImages[4], badge: "自由组合", subtitle: "68cm 窄书架，墙边角落也能用", lead: "适合收纳常用书、摆件和绿植。单组可放在客厅边角，多组并排可以组成整面开放书墙。", facts: [{ label: "主要材质", value: "白蜡木实木、隐藏式金属连接件" }, { label: "产品尺寸", value: "宽 680 × 深 320 × 高 1680 mm" }, { label: "可选颜色", value: "原木色、深茶色" }, { label: "配送时间", value: "现货及定制周期不同，请联系客服查询所在城市库存" }], details: [{ label: "01 · 适用场景", title: "适合谁、用在哪里", body: "适合收纳常用书、摆件和绿植。单组可放在客厅边角，多组并排可以组成整面开放书墙。" }, { label: "02 · 核心特点", title: "具体解决什么问题", body: "层板高度兼顾大开本书籍与常用收纳盒，侧面保留挡边，取放方便也不显厚重。" }, { label: "03 · 使用维护", title: "日常怎么使用和维护", body: "建议将书架固定到墙面，家中有儿童时必须安装防倾倒配件。层板请均匀承重。" }, { label: "04 · 购买提醒", title: "确定前请确认", body: "请结合现场条件、交付范围与客户实际需求，向客服确认适配性和最终方案。" }] },
    { slug: "offering-10", name: "远山玄关储物柜", category: "柜架收纳", price: "¥ 4,920 起", image: squareImages[5], badge: "入户收纳", subtitle: "钥匙、包袋和常穿鞋，进门就有地方放", lead: "台面放随身小物，抽屉收钥匙和票据，下层柜体放常穿鞋。38cm 进深适合大多数入户过道。", facts: [{ label: "主要材质", value: "橡木饰面、桦木多层板、实木拉手" }, { label: "产品尺寸", value: "宽 1200 × 深 380 × 高 1000 mm" }, { label: "可选颜色", value: "浅木色、深茶色" }, { label: "配送时间", value: "现货及定制周期不同，请联系客服查询所在城市库存" }], details: [{ label: "01 · 适用场景", title: "适合谁、用在哪里", body: "台面放随身小物，抽屉收钥匙和票据，下层柜体放常穿鞋。38cm 进深适合大多数入户过道。" }, { label: "02 · 核心特点", title: "具体解决什么问题", body: "柜内层板可调，底部预留扫地机器人位置；背板设透气孔，日常鞋履不易积味。" }, { label: "03 · 使用维护", title: "日常怎么使用和维护", body: "潮湿鞋履请晾干后再放入柜内。柜体靠墙摆放并安装防倾倒配件，台面不要长期积水。" }, { label: "04 · 购买提醒", title: "确定前请确认", body: "请结合现场条件、交付范围与客户实际需求，向客服确认适配性和最终方案。" }] }
  ];

  const cases = [
    { slug: "case-01", title: "92㎡两居空间方案：客厅不做电视墙", metaPrimary: "两居 · 92㎡", metaSecondary: "两口之家", image: squareImages[0], summary: "用书架、三人沙发和一把休闲椅，围出一家人真正会坐下来的客厅。", challenge: "这类两居室需要兼顾藏书、会客和连续通道。满墙电视柜可能压缩通行空间。", solution: "取消满墙电视柜，改用 28cm 深的开放书架；三人沙发靠墙摆放，休闲椅斜向窗边，保留完整通道。", result: "方案把书、茶具和充电设备分区收纳，并为主过道留出通行宽度，方便日常打扫。", detailTitle: "不追求“空”，而是把常用的东西放对位置", detail1: "沙发宽度控制在 2.2 米，右侧留出边几和落地灯的位置。茶几选择轻巧款，来客较多时可以随手挪开。", detail2: "书架下层放重书和收纳盒，上层摆常看的书与纪念品。视觉不凌乱，取用也顺手。" },
    { slug: "case-02", title: "48㎡一室收纳方案：一面柜子解决全屋收纳", metaPrimary: "一室 · 48㎡", metaSecondary: "独居公寓", image: squareImages[3], summary: "衣柜、家政柜和展示格连成一体，小房子也能保持清爽。", challenge: "小户型若用多个零散柜子放衣物和设备，容易切碎卧室与客厅的使用空间。", solution: "沿北侧墙体做连续柜体：卧室一端挂衣，中间放清洁工具，靠客厅一端留开放格和设备抽屉。", result: "连续柜体将收纳集中，房间中央可留出通道，窗边保留工作位。", detailTitle: "柜子做得多，不代表空间一定压抑", detail1: "柜门统一为浅木色，拉手和分缝尽量简洁。高频物品放在腰部到视线高度，换季用品放在顶部。", detail2: "柜体深度根据物品调整，挂衣区 60cm，家政区 45cm，展示区只有 30cm，避免无效占地。" },
    { slug: "case-03", title: "138㎡三代同堂餐厅方案：餐桌成为家的中心", metaPrimary: "家庭 · 138㎡", metaSecondary: "三代同住", image: squareImages[2], summary: "一张 1.8 米长桌，兼顾吃饭、备餐、写作业和家人聊天。", challenge: "三代同住时，餐厅常常需要兼顾备餐、用餐和孩子学习，封闭分区会降低协作效率。", solution: "打开餐厅与厨房之间的隔断，以长桌连接两个空间；餐边柜分出餐具、饮水和文具三个区域。", result: "长桌与餐边柜把备餐、用餐和文具收纳分开，减少高频时段的动线交叉。", detailTitle: "餐厅不只吃饭，更是全家使用频率最高的地方", detail1: "餐桌四周至少保留 90cm 通道，靠墙一侧用长凳节省拉椅空间；吊灯对准桌面中心，不影响视线交流。", detail2: "餐边柜台面离插座较近，咖啡机、饮水机和电饭煲集中摆放，减少厨房台面的杂物。" },
    { slug: "case-04", title: "76㎡卧室整理方案：卧室只保留睡眠和收纳", metaPrimary: "卧室 · 76㎡", metaSecondary: "双人卧室", image: squareImages[3], summary: "低床头、推拉门衣柜和窄书桌，让卧室安静又好用。", challenge: "卧室临街且面积有限时，开门衣柜与床头柜容易相互干扰，工作设备也常占据床边。", solution: "换成推拉门衣柜，床头两侧用壁灯释放台面；工作位移到窗边，并用抽屉收起电脑配件。", result: "推拉门衣柜减少开门占地，床两侧预留通行位置，工作设备集中到窗边。", detailTitle: "睡得好，先把卧室里的视觉杂物减下来", detail1: "床、衣柜和窗帘采用相近的中性色，减少大面积色差。手机、充电线和常用药品统一收进床头抽屉。", detail2: "书桌进深只有 56cm，满足偶尔办公，又不会让工作区域成为卧室的视觉中心。" },
    { slug: "case-05", title: "成都客厅改造：用 1㎡做一个阅读角", metaPrimary: "成都 · 1㎡", metaSecondary: "局部改造", image: squareImages[1], summary: "不动硬装，增加一把椅子、一张边几和一盏灯，闲置角落就能用起来。", challenge: "客厅窗边采光很好，却一直空着。屋主习惯在沙发上看书，但容易被电视和家人活动打断。", solution: "选择 72cm 宽的高靠背休闲椅，配 46cm 窄边几；壁灯装在肩部后上方，避免光线直射眼睛。", result: "阅读用品集中在一个位置，不影响客厅主通道；边几也可以临时移动到沙发旁使用。", detailTitle: "小改动是否好用，关键看尺寸和光线", detail1: "椅子与墙面留出约 15cm，坐下时不会顶到窗帘。边几高度接近扶手，水杯和书伸手就能拿到。", detail2: "阅读灯使用可调角度灯头，色温选择 3000K 左右，晚上阅读比只开顶灯更舒适。" },
    { slug: "case-06", title: "武汉 6㎡阳台：晾衣、养花、吃早餐都能兼顾", metaPrimary: "武汉 · 6㎡", metaSecondary: "多功能阳台", image: heroImage, summary: "折叠桌、窄柜和移动花架，让家务区也能成为每天愿意停留的地方。", challenge: "阳台狭长，既要放清洁用品和晾衣设备，又想给两个人留出喝咖啡、吃早餐的位置。", solution: "一侧设置 35cm 深窄柜与折叠桌，另一侧使用带轮花架；洗衣用品统一放进吊柜，晾衣架收至顶面。", result: "折叠桌收起后不影响晾衣和通行，展开后可坐两人；植物浇水和阳台清洁也更集中。", detailTitle: "阳台要好用，首先把家务用品收整齐", detail1: "窄柜按清洁剂、工具和备用纸品分层，常用物放在伸手可取的位置，重物放在下层。", detail2: "桌面使用耐水材质，靠窗位置预留插座；所有活动家具都能单人移动，方便定期清洁地面。" }
  ];

  const articles = [
    { slug: "article-01", title: "客厅家具怎么摆？先把这 3 条动线留出来", category: "家居攻略", date: "2026.07.28", image: squareImages[0], summary: "进门、通往阳台、沙发到餐厅，这三条路顺了，客厅才真正好用。", intro: "买家具前先看通道，比先定风格更重要。下面用常见户型举例，说明哪些尺寸需要提前留出来。", quote: "先把人走的路留出来，再决定家具放哪里。", sections: [{ title: "一、进门到客厅，主通道尽量留出 90cm", body: "如果入户后要经过客厅去卧室或阳台，这条路每天都会走很多次。单人通行建议至少留 80cm，家里有老人、儿童或需要搬运大件时，90—110cm 会更从容。" }, { title: "二、沙发和茶几之间，40cm 左右更顺手", body: "距离太近会影响起身，太远又不方便拿水杯。常规沙发与茶几之间可留 35—45cm；如果客厅较小，也可以用边几替代大茶几。" }, { title: "三、餐椅后方，要算上拉椅子的空间", body: "餐椅后方只有通道时，至少预留 75cm；后面还要经常走人，建议留到 90cm。量尺寸时要从桌边开始算，不是从椅背开始算。" }] },
    { slug: "article-02", title: "实木家具怎么保养？日常做好这 5 件事", category: "家具保养", date: "2026.07.16", image: squareImages[4], summary: "及时擦水、远离热源、保持通风，比频繁打蜡更有用。", intro: "实木会随温湿度产生轻微变化，这是材料的正常特性。保养不需要很复杂，关键是减少突然、持续的环境刺激。", quote: "实木怕的不是正常使用，而是长时间积水、暴晒和忽干忽湿。", sections: [{ title: "一、水渍和油污要及时擦干", body: "日常用拧干的软布顺着木纹擦拭即可。餐桌上的水杯、热锅和花盆建议加杯垫、隔热垫与托盘，避免水分和高温直接接触桌面。" }, { title: "二、别让家具紧贴暖气或空调出风口", body: "持续高温和直吹会让木材局部过度干燥。家具与暖气、壁炉等热源保持适当距离，梅雨季注意通风除湿。" }, { title: "三、减少长时间阳光直晒", body: "阳光会让木材和涂层逐渐变色。同一位置如果长期被桌垫或摆件遮住，也可能形成明显色差，建议隔一段时间调整位置。" }, { title: "四、室内不要忽干忽湿", body: "梅雨季可以适当除湿，冬季使用地暖或暖气时注意补充室内湿度。无需追求固定数值，避免环境在短时间内大幅变化更重要。" }, { title: "五、连接件需要定期检查", body: "床、桌椅等经常受力的家具，建议每半年检查一次螺丝和连接件。搬动时整体抬起，不要直接拖拽，以免结构松动或划伤地板。" }] },
    { slug: "article-03", title: "客厅只装一盏主灯够不够？先看这 3 种用光需求", category: "家居攻略", date: "2026.06.30", image: squareImages[1], summary: "看电视、读书和打扫需要的光不同，一盏灯很难全部兼顾。", intro: "客厅照明不是灯越多越好，而是让不同的灯分别解决看得清、用得顺手和放松氛围三个问题。", quote: "先确定哪里需要光，再选择灯具，不要先买灯再找位置。", sections: [{ title: "基础照明：保证日常活动看得清", body: "吸顶灯、筒灯或无主灯都可以作为基础照明。重点是亮度均匀，避免电视墙和沙发区出现明显眩光。" }, { title: "重点照明：阅读和展示要单独补光", body: "沙发旁阅读可使用落地灯，餐边柜或挂画可用小角度射灯。灯具最好能独立开关，不需要时不用全部点亮。" }, { title: "氛围照明：晚上给眼睛一个过渡", body: "电视背景光、低位台灯或柜内灯适合夜间使用。色温可控制在 2700—3000K，光线柔和即可，不必追求过高亮度。" }] },
    { slug: "article-04", title: "小户型怎么显大？这 3 个办法比少买家具更实用", category: "家居攻略", date: "2026.06.12", image: squareImages[3], summary: "家具选对尺寸、柜子尽量成组、通道保持连续，小家也能住得舒展。", intro: "小户型不一定要把家具减到最少。真正影响空间感的，是家具之间是否零碎、通道是否被切断，以及收纳有没有集中。", quote: "小户型最怕的不是东西多，而是每件东西都单独占一块地方。", sections: [{ title: "一、先选大件，再补小件", body: "先确定沙发、床、餐桌和衣柜的尺寸，再决定边几、斗柜和装饰品。大件关系清楚后，小件才不会堵住通道。" }, { title: "二、同一面墙的柜子尽量统一", body: "多个高低不同的小柜容易切碎墙面。条件允许时，把衣柜、家政柜或餐边柜组合成连续界面，视觉更整齐，容量也更高。" }, { title: "三、选择离地或推拉结构", body: "离地家具方便清洁，也显得轻盈；床边和窄过道可以优先考虑推拉门柜体，减少开门所需空间。" }] },
    { slug: "article-05", title: "实木家具为什么会有色差和伸缩缝？", category: "选材知识", date: "2026.05.25", image: squareImages[2], summary: "木纹、矿物线、色差和轻微伸缩，是天然木材常见的自然特征。", intro: "同一种木材也不会每块都长得一样。了解哪些属于自然差异，哪些需要联系售后，买回家后会更安心。", quote: "实木不是印刷出来的纹理，每一块板材都会有自己的颜色和生长痕迹。", sections: [{ title: "色差从哪里来", body: "树木的生长位置、取材部位和光照时间不同，颜色就会有深浅差异。樱桃木、黑胡桃木等木材在使用中还会逐渐氧化变色。" }, { title: "为什么要预留伸缩缝", body: "木材会吸收和释放空气中的水分。桌面、柜门等大面积部件预留合理缝隙，可以减少季节变化带来的开裂或变形风险。" }, { title: "什么情况需要联系售后", body: "轻微色差、木结和细小矿物线通常属于自然特征；如果出现影响使用的明显开裂、结构松动或柜门无法正常开合，应及时停止使用并联系售后检查。" }] },
    { slug: "article-06", title: "卧室颜色怎么搭？先降低对比度，再选喜欢的颜色", category: "选材知识", date: "2026.05.08", image: squareImages[3], summary: "墙面、床、柜子和窗帘的明暗差别小一点，卧室更容易显得安静。", intro: "卧室不必只有白色和米色。想让空间耐看，先处理大面积颜色之间的关系，再用床品和小件增加变化。", quote: "卧室配色的重点不是颜色少，而是大面积颜色不要互相抢。", sections: [{ title: "先确定墙面和柜体两个大色块", body: "墙面与衣柜占据的面积最大，建议先确定它们的明度和冷暖。浅墙配浅木，或灰墙配深木，都可以形成稳定背景。" }, { title: "床和窗帘不必完全同色", body: "保持相近明度即可，不需要购买成套颜色。布艺床、窗帘和床品可以有细微深浅变化，空间会更有层次。" }, { title: "亮色放在容易更换的小件上", body: "抱枕、毯子、装饰画和台灯适合承担亮色。以后想换季或改变心情，只更换少量物品就能调整卧室氛围。" }] }
  ];

  window.SITE_CONTENT = {
    schemaVersion: "1.0.0",
    brand: {
      name: "木序家居",
      shortName: "木序",
      tagline: "实木家具与全屋搭配",
      logoText: "木序家居",
      logoImage: "",
      foundedYear: "",
      copyrightYear: "2026"
    },
    seo: {
      language: "zh-CN",
      siteTitle: "木序家居｜适合中国家庭的实木家具",
      titleSeparator: "｜",
      defaultDescription: "木序家居提供沙发、桌椅、床具和柜架收纳等实木家具，以及适合城市家庭的全屋搭配服务。",
      keywords: "实木家具,家居搭配,沙发,餐桌,床具,收纳家具",
      themeColor: "#181817",
      canonicalBase: ""
    },
    images: {
      hero: heroImage,
      gallery: squareImages,
      defaultAlt: "木序家居空间与产品展示"
    },
    contact: {
      phoneLabel: "客服热线",
      phoneDisplay: "请以正式公布的信息为准",
      phoneHref: "",
      emailLabel: "电子邮箱",
      email: "联系渠道待公布",
      emailHref: "",
      addressLabel: "杭州体验店",
      address: "门店地址请以正式公布的信息为准",
      hoursLabel: "营业时间",
      hours: "周二至周日 10:00—18:00（周一店休）",
      serviceHours: "09:30—18:00"
    },
    navigation: [
      { label: "首页", href: "/" },
      { label: "关于我们", href: "/about/", children: [
        { label: "品牌故事", href: "/about/#story" },
        { label: "产品原则", href: "/about/#principles" },
        { label: "购买流程", href: "/about/#process" }
      ] },
      { label: "空间方案", href: "/cases/", children: [
        { label: "92㎡两居空间方案", href: "/cases/case-01/" },
        { label: "48㎡一室收纳方案", href: "/cases/case-02/" },
        { label: "138㎡三代同堂餐厅方案", href: "/cases/case-03/" },
        { label: "76㎡卧室整理方案", href: "/cases/case-04/" }
      ] },
      { label: "全部产品", href: "/products/", children: categories.map((item) => ({ label: item.name, href: `/products/?category=${encodeURIComponent(item.name)}` })) },
      { label: "新闻资讯", href: "/news/", children: ["家居攻略", "选材知识", "家具保养"].map((name) => ({ label: name, href: `/news/?category=${encodeURIComponent(name)}` })) },
      { label: "常见问题", href: "/faq/" }
    ],
    footer: {
      description: "专注城市家庭的实木家具与全屋搭配，让家具尺寸合适、用着顺手，也经得住日常使用。",
      navigationTitle: "网站导航",
      navigationLinks: [
        { label: "品牌介绍", href: "/about/" },
        { label: "全部产品", href: "/products/" },
        { label: "空间方案", href: "/cases/" },
        { label: "新闻资讯", href: "/news/" },
        { label: "常见问题", href: "/faq/" }
      ],
      categoryTitle: "产品分类",
      contactTitle: "联系我们",
      contactAction: "预约到店体验",
      disclaimer: "产品价格、颜色与交付时间请以门店确认为准"
    },
    ui: {
      home: "首页", openMenu: "打开菜单", closeMenu: "关闭菜单", mobileNav: "移动端导航", mainNav: "主导航",
      mobileCta: "预约到店", viewDetail: "查看详情", viewArticle: "查看全文", allLabel: "全部", allOfferings: "全部产品",
      countPrefix: "共", itemUnit: "件产品", heroSwitch: "主视觉切换", consult: "咨询客服", submitSuccess: "内容已整理，请通过正式渠道联系。",
      related: "相关推荐", moreCases: "更多方案", formRequired: "请完整填写必填信息"
    },
    home: {
      heroKicker: "木序家居 · 实木家具与全屋搭配",
      heroImageAlt: "木序家居原木客厅",
      heroSlides: [
        { title: "住得舒服，\n才是家的样子", copy: "适合中国家庭的实木家具，尺寸合适，用着也顺手。" },
        { title: "家具尺寸选对了，\n家里就宽敞一半", copy: "从客厅到卧室，按真实户型搭配，不浪费每一平方米。" },
        { title: "每天都要用的家具，\n更要经得住时间", copy: "选材、结构和保养方法都说清楚，买得明白，用得放心。" },
        { title: "一件单品，\n也能把家慢慢配齐", copy: "先解决眼前最需要的，再根据空间和预算逐步添置。" }
      ],
      heroPrimary: { label: "查看全部产品", href: "/products/" },
      heroSecondary: { label: "看看别人怎么搭", href: "/cases/" },
      intro: {
        eyebrow: "品牌介绍", title: "空间不大，\n更要把尺寸做对。",
        paragraphs: [
          "木序家居关注城市住宅的家具选择。我们从中国家庭常见的户型和使用习惯出发，做沙发、桌椅、床具和收纳家具。",
          "每件产品都会标明材质、尺寸、颜色和保养方法。需要搭配建议时，设计顾问也会根据户型、家庭成员和预算，帮你选择更合适的产品。"
        ],
        metricValue: "尺寸", metricLabel: "专注实木家具与城市户型搭配", image: squareImages[5], imageAlt: "木序家居上门测量",
        action: { label: "了解木序家居", href: "/about/" }
      },
      categoriesSection: { eyebrow: "产品分类", title: "按空间和用途选家具", lead: "客厅、餐厅、卧室和书房常用家具都在这里，先选品类，再看尺寸和材质。", action: "查看全部产品" },
      casesSection: { eyebrow: "空间方案", title: "不同户型，家具应该怎么选", lead: "从两居室、小户型到三代同堂，看看尺寸、动线和收纳是怎么安排的。", action: "查看全部方案", displayCount: 4 },
      servicesSection: {
        eyebrow: "购买服务", title: "从选尺寸到送装，\n每一步都有人跟进。", lead: "下单前确认空间和产品信息，送装后提供使用与保养说明。",
        items: [
          { title: "免费搭配建议", description: "根据户型、家庭成员和预算推荐合适产品" },
          { title: "尺寸上门复核", description: "定制柜体和大件家具下单前再次确认尺寸" },
          { title: "送货安装一体", description: "预约时间送货上门，完成安装和包装清理" },
          { title: "售后及时响应", description: "产品使用、五金调整和补件问题可联系客服" }
        ]
      },
      articlesSection: { eyebrow: "家居指南", title: "买之前看一看，住进去少走弯路", lead: "关于尺寸、材质、搭配和保养，我们把常见问题写得更具体。", action: "查看全部文章", sideCount: 4 }
    },
    about: {
      hero: { title: "关于木序", description: "不追求堆满空间，而是让每件家具都适合真实生活。", image: squareImages[5] },
      story: { eyebrow: "品牌故事", title: "家具不是摆给别人看的，\n是自己每天都要用的。", paragraphs: ["在规划城市小户型家具时，经常遇到同一个问题：看起来漂亮的家具，搬回家后却太大、难打理，或者根本不符合一家人的使用习惯。", "因此，木序把产品重点放在三个方面：尺寸适合常见住宅、材质和结构说明清楚、日常清洁维护不麻烦。无论是一张餐桌还是一套全屋家具，都先从“家里能不能放、每天好不好用”开始考虑。"], image: heroImage, imageAlt: "木序家居原木客厅搭配", metricValue: "日常", metricLabel: "从生活习惯出发" },
      principles: { eyebrow: "产品原则", title: "买家具时最关心的事，我们先说明白", items: [
        { label: "01 · 尺寸", title: "放得下，也不挡路", description: "按常见户型控制产品尺寸，并把宽、深、高和使用所需空间标清楚。" },
        { label: "02 · 材质", title: "用什么材料，如实写明", description: "实木、板材、五金和软包分别说明，不用含糊的宣传词代替材质信息。" },
        { label: "03 · 使用", title: "好清洁，也方便维护", description: "考虑扫地机器人、可拆洗布套、活动层板和后期补件等实际需求。" },
        { label: "04 · 搭配", title: "不用一次把家买满", description: "先选最需要的大件，再根据空间、预算和生活变化逐步补充。" }
      ] },
      process: { eyebrow: "购买流程", title: "从咨询到送装，需要这 5 步", action: "预约到店或咨询", items: [
        { title: "说明需求", description: "告诉我们所在城市、户型面积、家庭成员、想买的家具和大致预算。" },
        { title: "选择产品", description: "设计顾问根据尺寸、风格和使用习惯，提供单品或组合搭配建议。" },
        { title: "确认订单", description: "逐项确认产品型号、颜色、材质、数量、价格、配送地址和预计时间。" },
        { title: "送货安装", description: "客服提前预约时间，师傅送货上门并完成安装，现场清理外包装。" },
        { title: "售后服务", description: "使用中遇到结构、五金、清洁或补件问题，可凭订单信息联系客服。" }
      ] }
    },
    offeringCategories: categories,
    offerings: products,
    offeringsPage: { hero: { title: "全部产品", description: "沙发、桌椅、床具和收纳家具，按品类查找更方便。", image: heroImage }, eyebrow: "产品中心", title: "找到适合你家的家具", allFilter: "全部产品", emptyTitle: "这个分类暂时没有产品", emptyDescription: "你可以查看其他分类，或联系客服了解更多产品。", emptyAction: "返回全部产品" },
    offeringDetail: { breadcrumbLabel: "全部产品", primaryAction: "咨询客服", secondaryActionPrefix: "查看更多", sectionEyebrow: "产品详情", sectionTitle: "购买前，你可能还想了解", relatedEyebrow: "同类推荐", relatedTitle: "你可能还喜欢", relatedCount: 3 },
    cases,
    casesPage: { hero: { title: "空间方案", description: "不同面积、不同家庭成员，家具尺寸和收纳方式也应该不一样。", image: squareImages[2] }, eyebrow: "空间规划参考", title: "看看不同户型怎么安排", lead: "每个方案从空间难点、调整步骤与预期使用方式展开。" },
    caseDetail: { breadcrumbLabel: "空间方案", processLabels: ["空间难点", "怎么调整", "方案效果"], detailEyebrow: "方案要点", action: "咨询我的需求", moreEyebrow: "更多方案", moreTitle: "继续看看其他案例", backAction: "返回全部方案", relatedCount: 2 },
    articleCategories: ["家居攻略", "选材知识", "家具保养"],
    articles,
    articlesPage: { hero: { title: "新闻资讯", description: "关于家具尺寸、空间搭配、材料选择和日常保养的实用内容。", image: squareImages[1] }, allFilter: "全部文章", singleMessage: "这个分类目前只有一篇文章。", backAction: "返回全部文章" },
    articleDetail: { breadcrumbLabel: "新闻资讯", author: "木序家居编辑部", readTime: "阅读约 3 分钟", imageCaption: "具体选择需要结合实际条件与客户需求判断", reminderTitle: "最后提醒", reminderBody: "文中信息用于一般性参考，具体方案、参数、价格、资质和适用条件，请以客户确认资料及正式文件为准。", relatedEyebrow: "相关推荐", relatedTitle: "你可能还想看", backAction: "返回全部文章", relatedCount: 3 },
    contactPage: {
      hero: { title: "预约到店或咨询", description: "想看实物、了解价格，或者不知道尺寸怎么选，都可以先联系我们。", image: squareImages[5] },
      eyebrow: "联系我们", title: "把你的需求告诉我们，\n客服会尽快联系你。", lead: "可以填写想了解的产品、户型面积和所在城市。需要定制或全屋搭配时，建议同时准备户型图和现场尺寸。",
      form: { nameLabel: "姓名", namePlaceholder: "请输入姓名", phoneLabel: "手机号码", phonePlaceholder: "请输入手机号码", topicLabel: "想了解的产品或服务", topicPlaceholder: "例如：具体产品 / 服务 / 解决方案", briefLabel: "补充说明", briefPlaceholder: "请填写所在地区、具体需求、使用场景和大致预算", submitLabel: "提交预约" }
    },
    adminPage: { eyebrow: "内容管理", title: "产品与服务列表", backAction: "返回网站首页", columns: ["名称", "所属分类", "参考价格", "发布状态", "资料完整度"], itemCodeLabel: "内容编号", status: "已发布", note: "当前为内容管理页面预览，可在正式项目中接入库存、订单、上下架和内容审核功能。" },
    notFound: { heroTitle: "页面未找到", title: "这个页面暂时无法查看", description: "页面地址可能已经调整，你可以返回首页，或从导航栏继续浏览。", action: "返回首页" }
  };
})();
