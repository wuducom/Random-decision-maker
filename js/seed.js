// 种子数据：三大模块的预设分类和选项
// 严格对齐 PRD §4 的分类名和选项名

const CATEGORY_COLORS = {
  purple: '#8b5cf6',
  cyan:   '#06b6d4',
  yellow: '#eab308',
  green:  '#22c55e',
  red:    '#ef4444',
  orange: '#f97316'
};

export function getDefaultData() {
  return {
    version: 1,
    modules: {
      food: {
        id: 'food',
        name: '晚饭吃啥',
        icon: '🍜',
        categories: [
          { id: 'food-sichuan',   name: '🔥 川菜',      color: CATEGORY_COLORS.red    },
          { id: 'food-japanese',  name: '🍱 日料',      color: CATEGORY_COLORS.cyan   },
          { id: 'food-western',   name: '🍝 西餐',      color: CATEGORY_COLORS.yellow },
          { id: 'food-hotpot',    name: '🍲 火锅烧烤',   color: CATEGORY_COLORS.orange },
          { id: 'food-fastfood',  name: '🥡 快餐简餐',   color: CATEGORY_COLORS.green  },
          { id: 'food-cantonese', name: '🥘 粤菜点心',   color: CATEGORY_COLORS.purple },
          { id: 'food-homemade',  name: '🍳 自己做饭',   color: CATEGORY_COLORS.purple }
        ]
      },
      place: {
        id: 'place',
        name: '周末去哪',
        icon: '🚶',
        categories: [
          { id: 'place-mall',     name: '🏬 商场逛街',   color: CATEGORY_COLORS.purple },
          { id: 'place-park',     name: '🌳 公园户外',   color: CATEGORY_COLORS.green  },
          { id: 'place-indoor',   name: '🎬 室内休闲',   color: CATEGORY_COLORS.cyan   },
          { id: 'place-sport',    name: '⚽ 运动健身',   color: CATEGORY_COLORS.orange },
          { id: 'place-culture',  name: '🏛️ 文化场馆',   color: CATEGORY_COLORS.yellow },
          { id: 'place-cafe',     name: '☕ 吃喝小憩',   color: CATEGORY_COLORS.red    },
          { id: 'place-home',     name: '🛋️ 宅家',      color: CATEGORY_COLORS.purple }
        ]
      },
      game: {
        id: 'game',
        name: '游戏玩什么',
        icon: '🎮',
        categories: [
          { id: 'game-rpg',       name: '⚔️ RPG/开放世界', color: CATEGORY_COLORS.purple },
          { id: 'game-fps',       name: '🔫 FPS/射击',     color: CATEGORY_COLORS.red    },
          { id: 'game-strategy',  name: '♟️ 策略/战棋',    color: CATEGORY_COLORS.yellow },
          { id: 'game-casual',    name: '🧩 休闲/独立',    color: CATEGORY_COLORS.green  },
          { id: 'game-racing',    name: '🏎️ 竞速/体育',    color: CATEGORY_COLORS.orange },
          { id: 'game-moba',      name: '🗡️ MOBA/网游',   color: CATEGORY_COLORS.cyan   },
          { id: 'game-card',      name: '🎴 卡牌/Roguelike', color: CATEGORY_COLORS.purple }
        ]
      }
    },
    itemsByModule: {
      food: [
        // 川菜
        { id: 'food-i001', categoryId: 'food-sichuan',  name: '麻婆豆腐', active: true },
        { id: 'food-i002', categoryId: 'food-sichuan',  name: '水煮鱼',   active: true },
        { id: 'food-i003', categoryId: 'food-sichuan',  name: '回锅肉',   active: true },
        { id: 'food-i004', categoryId: 'food-sichuan',  name: '宫保鸡丁', active: true },
        { id: 'food-i005', categoryId: 'food-sichuan',  name: '鱼香肉丝', active: true },
        { id: 'food-i006', categoryId: 'food-sichuan',  name: '口水鸡',   active: true },
        // 日料
        { id: 'food-i007', categoryId: 'food-japanese', name: '寿司',     active: true },
        { id: 'food-i008', categoryId: 'food-japanese', name: '拉面',     active: true },
        { id: 'food-i009', categoryId: 'food-japanese', name: '盖饭',     active: true },
        { id: 'food-i010', categoryId: 'food-japanese', name: '寿喜锅',   active: true },
        { id: 'food-i011', categoryId: 'food-japanese', name: '天妇罗',   active: true },
        // 西餐
        { id: 'food-i012', categoryId: 'food-western',  name: '牛排',     active: true },
        { id: 'food-i013', categoryId: 'food-western',  name: '意面',     active: true },
        { id: 'food-i014', categoryId: 'food-western',  name: '披萨',     active: true },
        { id: 'food-i015', categoryId: 'food-western',  name: '汉堡',     active: true },
        // 火锅烧烤
        { id: 'food-i016', categoryId: 'food-hotpot',   name: '麻辣火锅',   active: true },
        { id: 'food-i017', categoryId: 'food-hotpot',   name: '潮汕牛肉',   active: true },
        { id: 'food-i018', categoryId: 'food-hotpot',   name: '韩式烤肉',   active: true },
        { id: 'food-i019', categoryId: 'food-hotpot',   name: '串串香',     active: true },
        // 快餐简餐
        { id: 'food-i020', categoryId: 'food-fastfood', name: '黄焖鸡',     active: true },
        { id: 'food-i021', categoryId: 'food-fastfood', name: '沙县小吃',   active: true },
        { id: 'food-i022', categoryId: 'food-fastfood', name: '麦当劳',     active: true },
        { id: 'food-i023', categoryId: 'food-fastfood', name: '兰州拉面',   active: true },
        // 粤菜点心
        { id: 'food-i024', categoryId: 'food-cantonese', name: '早茶点心',  active: true },
        { id: 'food-i025', categoryId: 'food-cantonese', name: '叉烧饭',    active: true },
        { id: 'food-i026', categoryId: 'food-cantonese', name: '烧鹅饭',    active: true },
        // 自己做饭
        { id: 'food-i027', categoryId: 'food-homemade',  name: '番茄炒蛋饭', active: true },
        { id: 'food-i028', categoryId: 'food-homemade',  name: '煮面条',     active: true },
        { id: 'food-i029', categoryId: 'food-homemade',  name: '蛋炒饭',     active: true },
        { id: 'food-i030', categoryId: 'food-homemade',  name: '煎饺子',     active: true }
      ],
      place: [
        // 商场逛街
        { id: 'place-i001', categoryId: 'place-mall',   name: '万达广场',   active: true },
        { id: 'place-i002', categoryId: 'place-mall',   name: '大悦城',     active: true },
        { id: 'place-i003', categoryId: 'place-mall',   name: '万象城',     active: true },
        { id: 'place-i004', categoryId: 'place-mall',   name: '银泰',       active: true },
        // 公园户外
        { id: 'place-i005', categoryId: 'place-park',   name: '中央公园',   active: true },
        { id: 'place-i006', categoryId: 'place-park',   name: '植物园',     active: true },
        { id: 'place-i007', categoryId: 'place-park',   name: '爬山',       active: true },
        { id: 'place-i008', categoryId: 'place-park',   name: '湖边散步',   active: true },
        { id: 'place-i009', categoryId: 'place-park',   name: '骑行',       active: true },
        // 室内休闲
        { id: 'place-i010', categoryId: 'place-indoor', name: '电影院',     active: true },
        { id: 'place-i011', categoryId: 'place-indoor', name: 'KTV',       active: true },
        { id: 'place-i012', categoryId: 'place-indoor', name: '剧本杀',     active: true },
        { id: 'place-i013', categoryId: 'place-indoor', name: '密室逃脱',   active: true },
        { id: 'place-i014', categoryId: 'place-indoor', name: '电玩城',     active: true },
        { id: 'place-i015', categoryId: 'place-indoor', name: '书店',       active: true },
        // 运动健身
        { id: 'place-i016', categoryId: 'place-sport',  name: '健身房',     active: true },
        { id: 'place-i017', categoryId: 'place-sport',  name: '游泳',       active: true },
        { id: 'place-i018', categoryId: 'place-sport',  name: '羽毛球',     active: true },
        { id: 'place-i019', categoryId: 'place-sport',  name: '篮球',       active: true },
        // 文化场馆
        { id: 'place-i020', categoryId: 'place-culture', name: '博物馆',    active: true },
        { id: 'place-i021', categoryId: 'place-culture', name: '美术馆',    active: true },
        { id: 'place-i022', categoryId: 'place-culture', name: '科技馆',    active: true },
        // 吃喝小憩
        { id: 'place-i023', categoryId: 'place-cafe',   name: '咖啡馆发呆', active: true },
        { id: 'place-i024', categoryId: 'place-cafe',   name: '茶馆',       active: true },
        { id: 'place-i025', categoryId: 'place-cafe',   name: '甜品店',     active: true },
        // 宅家
        { id: 'place-i026', categoryId: 'place-home',   name: '在家躺平',   active: true },
        { id: 'place-i027', categoryId: 'place-home',   name: '叫外卖看剧', active: true },
        { id: 'place-i028', categoryId: 'place-home',   name: '在家打游戏', active: true }
      ],
      game: [
        // RPG/开放世界
        { id: 'game-i001', categoryId: 'game-rpg',      name: '塞尔达',     active: true },
        { id: 'game-i002', categoryId: 'game-rpg',      name: '艾尔登法环', active: true },
        { id: 'game-i003', categoryId: 'game-rpg',      name: '原神',       active: true },
        { id: 'game-i004', categoryId: 'game-rpg',      name: '巫师3',      active: true },
        { id: 'game-i005', categoryId: 'game-rpg',      name: '博德之门',   active: true },
        // FPS/射击
        { id: 'game-i006', categoryId: 'game-fps',      name: 'CS2',       active: true },
        { id: 'game-i007', categoryId: 'game-fps',      name: 'Valorant',  active: true },
        { id: 'game-i008', categoryId: 'game-fps',      name: 'Apex',      active: true },
        { id: 'game-i009', categoryId: 'game-fps',      name: 'COD',       active: true },
        { id: 'game-i010', categoryId: 'game-fps',      name: '绝地求生',   active: true },
        // 策略/战棋
        { id: 'game-i011', categoryId: 'game-strategy', name: '文明6',      active: true },
        { id: 'game-i012', categoryId: 'game-strategy', name: '群星',       active: true },
        { id: 'game-i013', categoryId: 'game-strategy', name: '王国风云',   active: true },
        { id: 'game-i014', categoryId: 'game-strategy', name: '火焰纹章',   active: true },
        // 休闲/独立
        { id: 'game-i015', categoryId: 'game-casual',   name: '星露谷',     active: true },
        { id: 'game-i016', categoryId: 'game-casual',   name: '动物森友会', active: true },
        { id: 'game-i017', categoryId: 'game-casual',   name: '我的世界',   active: true },
        { id: 'game-i018', categoryId: 'game-casual',   name: '胡闹厨房',   active: true },
        { id: 'game-i019', categoryId: 'game-casual',   name: '泰拉瑞亚',   active: true },
        // 竞速/体育
        { id: 'game-i020', categoryId: 'game-racing',   name: 'FIFA',       active: true },
        { id: 'game-i021', categoryId: 'game-racing',   name: 'NBA 2K',    active: true },
        { id: 'game-i022', categoryId: 'game-racing',   name: '极限竞速',   active: true },
        // MOBA/网游
        { id: 'game-i023', categoryId: 'game-moba',     name: '英雄联盟',   active: true },
        { id: 'game-i024', categoryId: 'game-moba',     name: 'DOTA2',     active: true },
        { id: 'game-i025', categoryId: 'game-moba',     name: '魔兽世界',   active: true },
        // 卡牌/Roguelike
        { id: 'game-i026', categoryId: 'game-card',     name: '杀戮尖塔',   active: true },
        { id: 'game-i027', categoryId: 'game-card',     name: '哈迪斯',     active: true },
        { id: 'game-i028', categoryId: 'game-card',     name: '月圆之夜',   active: true }
      ]
    },
    ui: {
      currentModuleId: 'food',
      currentCategoryIdByModule: {
        food:  'food-sichuan',
        place: 'place-mall',
        game:  'game-rpg'
      },
      modeByModule: {
        food:  'wheel',
        place: 'wheel',
        game:  'wheel'
      },
      scopeByModule: {
        food:  '__all__',
        place: '__all__',
        game:  '__all__'
      },
      panelWidths: {
        left: 300,
        right: 280
      },
      panelVisible: {
        left: true,
        right: true
      }
    }
  };
}

export { CATEGORY_COLORS };
