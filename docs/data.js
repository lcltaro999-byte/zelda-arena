// Cơ sở dữ liệu Zelda Arena v1.2: 60 Thẻ Tướng Chibi 3D, 16 Trang Bị +15 Có Nội Tại, Kích Hệ Duyên Phận, Phép Bổ Trợ, Boss Thế Giới, Tháp 100 Tầng, Cúp 16 Đội & Trang Phục
window.GAME_DATA = {
  RARITIES: [
    { id: 0, code: 'white',  name: 'Trắng',    stars: 2, maxLv: 30,  cost: 4,  mult: 0.65, color: '#94a3b8', border: '#475569', mats: null },
    { id: 1, code: 'green',  name: 'Lục',      stars: 3, maxLv: 50,  cost: 8,  mult: 0.85, color: '#4ade80', border: '#15803d', mats: [2, 1, 0, 0, 0], goldCost: 8000 },
    { id: 2, code: 'blue',   name: 'Lam',      stars: 4, maxLv: 75,  cost: 12, mult: 1.12, color: '#60a5fa', border: '#1d4ed8', mats: [3, 2, 1, 0, 0], goldCost: 25000 },
    { id: 3, code: 'purple', name: 'Tím',      stars: 5, maxLv: 99,  cost: 17, mult: 1.48, color: '#c084fc', border: '#6b21a8', mats: [4, 3, 3, 2, 0], goldCost: 80000 },
    { id: 4, code: 'orange', name: 'Cam',      stars: 6, maxLv: 120, cost: 21, mult: 1.92, color: '#f59e0b', border: '#b45309', mats: [5, 5, 4, 3, 2], goldCost: 250000 },
    { id: 5, code: 'red',    name: 'Đỏ Rồng',  stars: 7, maxLv: 140, cost: 24, mult: 2.50, color: '#ef4444', border: '#991b1b', mats: [8, 6, 6, 5, 4], goldCost: 1000000 }
  ],

  CLASSES: {
    tank:    { id: 'tank',    name: 'Đỡ Đòn',  dmgType: 'phys', desc: 'Máu & Giáp vượt trội, đứng Hàng Trước gánh sát thương.' },
    warrior: { id: 'warrior', name: 'Đấu Sĩ',  dmgType: 'phys', desc: 'Công vật lý cận chiến mạnh mẽ, càn quét hoặc ám sát.' },
    archer:  { id: 'archer',  name: 'Xạ Thủ',  dmgType: 'phys', desc: 'Sát thương vật lý tầm xa chí mạng cực lớn ở Hàng Sau.' },
    mage:    { id: 'mage',    name: 'Pháp Sư', dmgType: 'mag',  desc: 'Thuần Công Phép (Công VL = 0), nổ chiêu diện rộng & khống chế.' },
    support: { id: 'support', name: 'Hỗ Trợ',  dmgType: 'mag',  desc: 'Thuần Công Phép, hồi máu & tạo lá chắn bảo hộ toàn đội.' }
  },

  EVO_MATS: [
    { id: 'm0', name: 'Ngọc Hư Không Nhỏ',   color: '#a855f7', dropChapter: 0, stageHint: 'Khu 1: Rừng Chạng Vạng' },
    { id: 'm1', name: 'Thạch Anh Ma Pháp',   color: '#9333ea', dropChapter: 1, stageHint: 'Khu 2: Thảo Nguyên Băng' },
    { id: 'm2', name: 'Tinh Thể Lục Giác',   color: '#c084fc', dropChapter: 2, stageHint: 'Khu 3: Sòng Bài Ma Thuật' },
    { id: 'm3', name: 'Kim Cương Huyết Ảnh', color: '#e11d48', dropChapter: 3, stageHint: 'Khu 4: Tháp Thời Không' },
    { id: 'm4', name: 'Đóa Hoa Vĩnh Cửu',    color: '#d4b06a', dropChapter: 4, stageHint: 'Khu 5–8: Thánh Địa Thần Thoại' }
  ],

  // 60 THẺ TƯỚNG CHIBI DARK-FANTASY (2 Lính nguyên liệu + 58 Anh Hùng Huyền Thoại!)
  HEROES: [
    // --- Lính nguyên liệu cổ điển ---
    {
      id: 'linh_khien', name: 'Lính Khiên Gỗ', title: 'Tiểu Binh Cận Chiến', role: 'tank', baseRarity: 0, fodder: true,
      hp: 960, ad: 85, ap: 0, arm: 30, mr: 20,
      skill: { name: 'Dựng Khiên Gỗ', cd: 3, type: 'self_shield', vfx: 'solar_flare', mult: 1.4, desc: 'Núp sau tấm khiên gỗ, tự tạo lá chắn bằng 28% Máu tối đa.' },
      leader: { name: 'Đội Ngũ Kiên Cường', stat: 'arm', pct: 8, desc: '+8% Giáp vật lý toàn đội' }
    },
    {
      id: 'linh_phep', name: 'Lính Phù Thủy', title: 'Tiểu Binh Đánh Xa', role: 'mage', baseRarity: 1, fodder: true,
      hp: 760, ad: 0, ap: 140, arm: 16, mr: 24,
      skill: { name: 'Đạn Ma Pháp', cd: 3, type: 'single', vfx: 'charm_foxfire', mult: 1.75, desc: 'Bắn cầu ma pháp tím gây 175% Công phép lên mục tiêu trước mặt.' },
      leader: { name: 'Tụ Lực Ma Pháp', stat: 'ap', pct: 8, desc: '+8% Công phép toàn đội' }
    },

    // --- Bậc Khởi Đầu Lam 4★ ---
    {
      id: 'nam_doc', name: 'Trinh Sát Nấm Độc', title: 'Đội Trưởng Trinh Sát Nhanh Nhẹn', role: 'archer', baseRarity: 2,
      hp: 1180, ad: 238, ap: 0, arm: 24, mr: 24,
      skill: { name: 'Bẫy Nấm Độc Nổ', cd: 2, type: 'single_blind', vfx: 'mushroom_bomb', mult: 2.2, desc: 'Ném Nấm Độc nảy vào kẻ địch gây 220% sát thương và làm MÙ giảm 35% đòn đánh kế!' },
      leader: { name: 'Phi Tiêu Độc', stat: 'ad', pct: 18, desc: '+18% Công vật lý cho toàn đội' }
    },
    {
      id: 'cong_ly', name: 'Đại Tướng Công Lý', title: 'Thanh Kiếm Phán Quyết Hoàng Kim', role: 'tank', baseRarity: 2,
      hp: 1820, ad: 175, ap: 0, arm: 58, mr: 48,
      skill: { name: 'Công Lý Giáng Trần', cd: 2, type: 'taunt_shield', vfx: 'sky_sword', mult: 2.35, desc: 'Triệu hồi Đại Kiếm Hoàng Kim khổng lồ giáng từ trời xuống gây 235% Công VL + bật giáp Lòng Dũng Cảm!' },
      leader: { name: 'Ý Chí Bất Khuất', stat: 'hp', pct: 20, desc: '+20% Máu tối đa cho toàn đội' }
    },
    {
      id: 'cung_bang', name: 'Nữ Cung Băng Giá', title: 'Nữ Hoàng Đại Tiễn Hàn Băng', role: 'archer', baseRarity: 2,
      hp: 1150, ad: 248, ap: 0, arm: 22, mr: 28,
      skill: { name: 'Đại Tiễn Băng Hàn', cd: 3, type: 'col_pierce', vfx: 'ice_arrow', mult: 2.0, desc: 'Bắn Đại Tiễn Băng Pha Lê khổng lồ xuyên thủng cả CỘT DỌC (2 mục tiêu trước & sau) gây 200% Công VL!' },
      leader: { name: 'Tiễn Thuật Băng Giá', stat: 'ad', pct: 20, desc: '+20% Công vật lý cho toàn đội' }
    },
    {
      id: 'tinh_tu', name: 'Tinh Linh Tinh Tú', title: 'Thánh Nữ Ánh Sao Cứu Thế', role: 'support', baseRarity: 2,
      hp: 1320, ad: 0, ap: 225, arm: 28, mr: 46,
      skill: { name: 'Mưa Sao Cứu Rỗi', cd: 3, type: 'heal_all', vfx: 'starlight_wish', mult: 1.45, desc: 'Gọi cột sáng sao trời phủ xuống HỒI MÁU CHO TẤT CẢ ĐỒNG ĐỘI bằng 145% Công phép!' },
      leader: { name: 'Phước Lành Tinh Tú', stat: 'hp', pct: 20, desc: '+20% Máu tối đa cho toàn đội' }
    },
    {
      id: 'chien_than', name: 'Chiến Binh Bất Khuất', title: 'Mũi Giáo Chiến Thần Sparta', role: 'tank', baseRarity: 2,
      hp: 1740, ad: 190, ap: 0, arm: 56, mr: 42,
      skill: { name: 'Trời Sập Đại Kích', cd: 3, type: 'row_front_stun', vfx: 'solar_flare', mult: 1.65, desc: 'Nhảy vọt lên trời giáng giáo lửa xuống toàn bộ HÀNG TRƯỚC địch (165% Công VL) và dựng Khiên Chắn!' },
      leader: { name: 'Khiên Đồng Bất Diệt', stat: 'arm', pct: 32, desc: '+32% Giáp & Kháng phép toàn đội' }
    },
    {
      id: 'hoang_tu', name: 'Hoàng Tử Long Thương', title: 'Thái Tử Giáp Vàng Long Tộc', role: 'tank', baseRarity: 2,
      hp: 1860, ad: 182, ap: 0, arm: 60, mr: 45,
      skill: { name: 'Đại Địa Chấn', cd: 3, type: 'row_front_stun', vfx: 'cataclysm_crater', mult: 1.72, desc: 'Nhảy dập xuống dựng Vòng Đá Địa Chấn vây hãm toàn bộ HÀNG TRƯỚC địch (172% Công VL) + tạo giáp Hoàng Gia!' },
      leader: { name: 'Hoàng Kỳ Demacia', stat: 'hp', pct: 20, desc: '+20% Máu tối đa cho toàn đội' }
    },
    {
      id: 'tay_sung', name: 'Tay Súng Thanh Trừng', title: 'Xạ Thủ Song Lục Ánh Sáng', role: 'archer', baseRarity: 2,
      hp: 1190, ad: 252, ap: 0, arm: 24, mr: 25,
      skill: { name: 'Thanh Trừng Liên Thanh', cd: 2, type: 'col_pierce', vfx: 'culling_barrage', mult: 1.98, desc: 'Trượt ngang xả liên thanh 24 viên đạn Ánh Sáng Thánh Tích xuyên nát CỘT DỌC địch (198% Công VL)!' },
      leader: { name: 'Đạn Đôi Ánh Sáng', stat: 'ad', pct: 20, desc: '+20% Công vật lý cho toàn đội' }
    },
    {
      id: 'nguoi_may', name: 'Hộ Vệ Hỏa Tiễn', title: 'Người Máy Hơi Nước Bàn Tay Sắt', role: 'tank', baseRarity: 2,
      hp: 1920, ad: 168, ap: 0, arm: 64, mr: 52,
      skill: { name: 'Bàn Tay Hỏa Tiễn', cd: 2, type: 'back_snipe', vfx: 'rocket_grab', mult: 2.25, desc: 'Phóng Bàn Tay Sắt nối xích điện kéo giật 1 chủ lực HÀNG SAU địch ra trước mặt & giật sét 225% Công VL!' },
      leader: { name: 'Lá Chắn Năng Lượng', stat: 'arm', pct: 32, desc: '+32% Giáp & Kháng phép toàn đội' }
    },
    {
      id: 'nguoi_da', name: 'Khổng Lồ Thạch Sơn', title: 'Cự Nhân Đá Tảng Dung Nham', role: 'tank', baseRarity: 2,
      hp: 1980, ad: 176, ap: 0, arm: 68, mr: 46,
      skill: { name: 'Không Thể Cản Phá', cd: 3, type: 'row_front_stun', vfx: 'unstoppable_rock', mult: 1.78, desc: 'Hóa thiên thạch đá dung nham húc tung toàn bộ HÀNG TRƯỚC địch (178% Công VL) và bật Giáp Đá Hoa Cương!' },
      leader: { name: 'Giáp Đá Hoa Cương', stat: 'arm', pct: 34, desc: '+34% Giáp & Kháng phép toàn đội' }
    },
    {
      id: 'chuot_doc', name: 'Xạ Thủ Độc Dược', title: 'Kẻ Phục Kích Nỏ Ngầm Hắc Ám', role: 'archer', baseRarity: 2,
      hp: 1170, ad: 256, ap: 0, arm: 22, mr: 24,
      skill: { name: 'Nhắm Mắt Bắn Càn', cd: 2, type: 'row_back', vfx: 'venom_spray_bolts', mult: 1.96, desc: 'Khai hỏa nỏ máy liên hoàn tẩm độc lục huỳnh quang xuyên thủng toàn bộ HÀNG SAU địch (196% Công VL)!' },
      leader: { name: 'Độc Dược Ăn Mòn', stat: 'ad', pct: 20, desc: '+20% Công vật lý cho toàn đội' }
    },
    {
      id: 'ho_ve_anh_sang', name: 'Hộ Vệ Khiên Băng', title: 'Trái Tim Khổng Lồ Tuyết Sơn', role: 'support', baseRarity: 2,
      hp: 1560, ad: 0, ap: 218, arm: 46, mr: 48,
      skill: { name: 'Băng Địa Chấn', cd: 3, type: 'heal_shield_all', vfx: 'glacial_fissure_shield', mult: 1.42, desc: 'Nện Đại Khiên Tuyết Sơn dựng vách chắn pha lê bảo hộ và hồi máu toàn đội (142% Công phép)!' },
      leader: { name: 'Nấp Sau Ta Này', stat: 'hp', pct: 21, desc: '+21% Máu tối đa cho toàn đội' }
    },
    {
      id: 'ho_ve_rung', name: 'Thụ Thần Cổ Thụ', title: 'Linh Hồn Rừng Già Ngàn Năm', role: 'tank', baseRarity: 2,
      hp: 1960, ad: 174, ap: 0, arm: 66, mr: 52,
      skill: { name: 'Rễ Cây Trói Buộc', cd: 2, type: 'taunt_shield', vfx: 'cataclysm_crater', mult: 2.22, desc: 'Phóng đại thụ cổ ngữ trói chặt mục tiêu gây 222% Công VL và hút nhựa sống dựng Giáp Rừng Già!' },
      leader: { name: 'Nhựa Sống Cổ Thụ', stat: 'hp', pct: 21, desc: '+21% Máu tối đa cho toàn đội' }
    },
    {
      id: 'xa_thu_phao', name: 'Pháo Thủ Liên Thanh', title: 'Tiểu Đội Trưởng Đại Bác Lùn', role: 'archer', baseRarity: 2,
      hp: 1180, ad: 258, ap: 0, arm: 24, mr: 24,
      skill: { name: 'Đại Bác Đẩy Lùi', cd: 2, type: 'col_pierce', vfx: 'mega_rocket', mult: 2.04, desc: 'Nã đạn đại bác rồng lửa xuyên nát cả CỘT DỌC kẻ địch gây 204% Công VL!' },
      leader: { name: 'Thuốc Súng Hạng Nặng', stat: 'ad', pct: 21, desc: '+21% Công vật lý cho toàn đội' }
    },

    // --- Bậc Tinh Anh Tím 5★ ---
    {
      id: 'quang_cau', name: 'Tiểu Thư Ánh Sáng', title: 'Pháp Sư Cầu Vồng Tối Thượng', role: 'mage', baseRarity: 3,
      hp: 1240, ad: 0, ap: 278, arm: 24, mr: 40,
      skill: { name: 'Cầu Vồng Tối Thượng', cd: 3, type: 'col_pierce_crit', vfx: 'rainbow_laser', mult: 2.3, desc: 'Khóa tia laser đỏ rồi khai hỏa Đại Pháo Cầu Vồng xuyên thẳng cột dọc gây 230% Công phép!' },
      leader: { name: 'Hào Quang Lăng Kính', stat: 'ap', pct: 22, desc: '+22% Công phép cho toàn đội' }
    },
    {
      id: 'than_bai', name: 'Thần Bài Ma Thuật', title: 'Bậc Thầy Bài Phép Định Mệnh', role: 'mage', baseRarity: 3,
      hp: 1280, ad: 0, ap: 270, arm: 26, mr: 38,
      skill: { name: 'Định Mệnh Ba Lá', cd: 2, type: 'aoe_3', vfx: 'destiny_cards', mult: 1.82, desc: 'Rút cùng lúc 3 lá bài Đỏ - Vàng - Xanh phóng thẳng vào 3 kẻ địch, mỗi lá nổ 182% Công phép!' },
      leader: { name: 'Bàn Tay Vàng', stat: 'ap', pct: 22, desc: '+22% Công phép cho toàn đội' }
    },
    {
      id: 'ung_nhan', name: 'Xạ Thủ Chim Ưng', title: 'Đôi Cánh Trinh Sát Hoàng Gia', role: 'archer', baseRarity: 3,
      hp: 1250, ad: 272, ap: 0, arm: 26, mr: 26,
      skill: { name: 'Chim Ưng Không Kích', cd: 2, type: 'back_snipe', vfx: 'ice_arrow', mult: 2.35, desc: 'Chim ưng linh hồn lao vút xuống tập kích thẳng 1 chủ lực HÀNG SAU địch gây 235% Công VL!' },
      leader: { name: 'Mắt Chim Ưng', stat: 'ad', pct: 22, desc: '+22% Công vật lý cho toàn đội' }
    },
    {
      id: 'thai_duong', name: 'Nữ Thần Thái Dương', title: 'Bình Minh Rực Cháy Khiên Vàng', role: 'tank', baseRarity: 3,
      hp: 2040, ad: 168, ap: 0, arm: 72, mr: 60,
      skill: { name: 'Thái Dương Hạ Thế', cd: 3, type: 'row_front_stun', vfx: 'solar_flare', mult: 1.6, desc: 'Gọi cột lửa mặt trời giáng xuống HÀNG TRƯỚC địch (160% Công VL) và tạo Khiên Nhật Thực cực dày!' },
      leader: { name: 'Giáp Ánh Dương', stat: 'arm', pct: 38, desc: '+38% Giáp & Kháng phép toàn đội' }
    },
    {
      id: 'ho_ly', name: 'Hồ Ly Lửa Thiêng', title: 'Cửu Vĩ Thiên Hồ Mê Hoặc', role: 'mage', baseRarity: 3,
      hp: 1270, ad: 0, ap: 282, arm: 25, mr: 42,
      skill: { name: 'Hôn Gió Lửa Hồ Ly', cd: 3, type: 'row_back', vfx: 'charm_foxfire', mult: 1.95, desc: 'Phóng Trái Tim Mê Hoặc & 3 cầu Lửa Hồ Ly quét sạch HÀNG SAU địch (195% Công phép) + hút máu!' },
      leader: { name: 'Mê Hồn Hương', stat: 'ap', pct: 24, desc: '+24% Công phép cho toàn đội' }
    },
    {
      id: 'kiem_thanh', name: 'Kiếm Thánh Vô Ảnh', title: 'Tuyệt Thế Kiếm Đạo Cực Tốc', role: 'warrior', baseRarity: 3,
      hp: 1340, ad: 298, ap: 0, arm: 30, mr: 28,
      skill: { name: 'Tuyệt Kỹ Alpha', cd: 2, type: 'aoe_3', vfx: 'alpha_strike', mult: 1.95, desc: 'Hóa tia chớp ngọc bích biến mất khỏi sân, lướt chữ Z chém liên hoàn 3 kẻ địch với 195% Công VL!' },
      leader: { name: 'Kiếm Thuật Vô Cực', stat: 'ad', pct: 24, desc: '+24% Công vật lý cho toàn đội' }
    },
    {
      id: 'ba_vuong', name: 'Chiến Vương Bất Tử', title: 'Bá Vương Đại Đao Cuồng Nộ', role: 'warrior', baseRarity: 3,
      hp: 1580, ad: 286, ap: 0, arm: 38, mr: 32,
      skill: { name: 'Từ Chối Tử Thần', cd: 2, type: 'col_pierce_crit', vfx: 'rage_cleave', mult: 2.25, desc: 'Bùng lửa băng cuồng nộ xoay đại đao chém xuyên CỘT DỌC (225% Công VL, xuyên 40% Giáp)!' },
      leader: { name: 'Huyết Nộ Phương Bắc', stat: 'ad', pct: 23, desc: '+23% Công vật lý cho toàn đội' }
    },
    {
      id: 'may_cat', name: 'Đao Phủ Huyết Phủ', title: 'Đại Tướng Chiến Rìu Đoạt Mệnh', role: 'tank', baseRarity: 3,
      hp: 1960, ad: 215, ap: 0, arm: 66, mr: 50,
      skill: { name: 'Máy Chém Đoạt Mệnh', cd: 2, type: 'assassinate', vfx: 'guillotine_axe', mult: 2.55, desc: 'Nhảy vọt lên không bổ dọc lưỡi Rìu Huyết Phủ xuống kẻ địch THẤP MÁU NHẤT gây 255% Công VL!' },
      leader: { name: 'Uy Áp Đao Phủ', stat: 'hp', pct: 23, desc: '+23% Máu tối đa cho toàn đội' }
    },
    {
      id: 'than_ca_sau', name: 'Thần Cá Sấu Sa Mạc', title: 'Chiến Thần Cổ Đại Hoàng Sa', role: 'tank', baseRarity: 3,
      hp: 2080, ad: 195, ap: 0, arm: 70, mr: 58,
      skill: { name: 'Cơn Thịnh Nộ Sa Mạc', cd: 3, type: 'taunt_shield', vfx: 'desert_storm', mult: 2.1, desc: 'Hóa khổng lồ giữa bão cát cổ ngữ, bổ rìu gây 210% Công VL và bật Giáp Thần Sa Mạc siêu dày!' },
      leader: { name: 'Thần Quyền Hoàng Sa', stat: 'arm', pct: 36, desc: '+36% Giáp & Kháng phép toàn đội' }
    },
    {
      id: 'phao_thu', name: 'Pháo Thủ Tên Lửa', title: 'Nữ Quái Đầu Đạn Cá Mập', role: 'archer', baseRarity: 3,
      hp: 1220, ad: 288, ap: 0, arm: 23, mr: 24,
      skill: { name: 'Tên Lửa Siêu Khủng Khiếp', cd: 3, type: 'aoe_all', vfx: 'mega_rocket', mult: 1.72, desc: 'Bắn Đầu Đạn Cá Mập khổng lồ lao vào giữa sân địch, nổ nấm khói hồng-xanh sát thương TOÀN ĐỘI ĐỊCH (172% Công VL)!' },
      leader: { name: 'Hưng Phấn Phá Hủy', stat: 'ad', pct: 24, desc: '+24% Công vật lý cho toàn đội' }
    },
    {
      id: 'nha_tham_hiem', name: 'Nhà Thám Hiểm Hoàng Kim', title: 'Cung Thủ Găng Tay Cổ Ngữ', role: 'archer', baseRarity: 3,
      hp: 1240, ad: 282, ap: 0, arm: 25, mr: 28,
      skill: { name: 'Cung Ánh Sáng Tinh Tuyệt', cd: 2, type: 'row_back', vfx: 'trueshot_barrage', mult: 1.98, desc: 'Giương găng tay ánh sáng bắn sóng Bán Nguyệt Hoàng Kim khổng lồ càn quét toàn bộ HÀNG SAU địch (198% Công VL)!' },
      leader: { name: 'Phát Bắn Thần Bí', stat: 'ad', pct: 23, desc: '+23% Công vật lý cho toàn đội' }
    },
    {
      id: 'cam_ca', name: 'Đại Cầm Sư Thiên Âm', title: 'Nữ Thần Đàn Cầm Giai Điệu', role: 'support', baseRarity: 3,
      hp: 1420, ad: 0, ap: 255, arm: 32, mr: 52,
      skill: { name: 'Khúc Cao Trào Thiên Âm', cd: 3, type: 'heal_shield_all', vfx: 'crescendo_wave', mult: 1.5, desc: 'Gảy Sóng Nhạc Hoàng Kim hồi máu toàn đội (150% Công phép) và bao phủ Lá Chắn Giai Điệu!' },
      leader: { name: 'Bản Hòa Tấu Bất Diệt', stat: 'hp', pct: 24, desc: '+24% Máu tối đa cho toàn đội' }
    },
    {
      id: 'hoa_vuong', name: 'Tiểu Yêu Hỏa Ngục', title: 'Đứa Trẻ Của Biển Lửa Đỏ', role: 'mage', baseRarity: 3,
      hp: 1290, ad: 0, ap: 286, arm: 26, mr: 42,
      skill: { name: 'Triệu Hồi Hỏa Thần', cd: 2, type: 'aoe_3', vfx: 'inferno_meteor', mult: 1.92, desc: 'Giáng thiên thạch Lửa Địa Ngục nổ tung thiêu đốt 3 kẻ địch với 192% Công phép!' },
      leader: { name: 'Hỏa Ngục Thiêu Đốt', stat: 'ap', pct: 24, desc: '+24% Công phép cho toàn đội' }
    },
    {
      id: 'cai_nguc', name: 'Cai Ngục Xiềng Xích', title: 'Kẻ Gặt Hồn Lồng Đèn Xanh', role: 'support', baseRarity: 3,
      hp: 1620, ad: 0, ap: 262, arm: 48, mr: 52,
      skill: { name: 'Đóng Hộp U Minh', cd: 2, type: 'aoe_front_splash', vfx: 'soul_prison_box', mult: 1.95, desc: 'Quăng lưỡi hái xích lục dựng 5 bức tường Ngục Tù Linh Hồn giam cầm nổ 195% Công phép Hàng Trước & lan 50% Hàng Sau!' },
      leader: { name: 'Lồng Đèn Đoạt Hồn', stat: 'hp', pct: 24, desc: '+24% Máu tối đa cho toàn đội' }
    },
    {
      id: 'ky_si_rong', name: 'Long Nữ Hỏa Diệm', title: 'Chiến Binh Huyết Thống Hỏa Long', role: 'tank', baseRarity: 3,
      hp: 2060, ad: 208, ap: 0, arm: 68, mr: 58,
      skill: { name: 'Hóa Thân Hỏa Long', cd: 3, type: 'row_front_stun', vfx: 'flame_dragon_dive', mult: 1.75, desc: 'Hóa thành Cự Long Lửa lao xuống khè biển lửa thiêu đốt toàn bộ HÀNG TRƯỚC địch (175% Công VL) và bật Giáp Rồng!' },
      leader: { name: 'Huyết Thống Cự Long', stat: 'arm', pct: 37, desc: '+37% Giáp & Kháng phép toàn đội' }
    },
    {
      id: 'sung_hai_tac', name: 'Nữ Hoàng Hải Tặc', title: 'Thuyền Trưởng Song Súng Đại Dương', role: 'archer', baseRarity: 3,
      hp: 1260, ad: 292, ap: 0, arm: 25, mr: 26,
      skill: { name: 'Bão Đạn Hải Tặc', cd: 3, type: 'aoe_all', vfx: 'bullet_time_cone', mult: 1.75, desc: 'Cười vang khai hỏa song súng kíp vàng, quạt nón Bão Đạn Lửa càn quét TOÀN BỘ SÂN ĐỊCH (175% Công VL)!' },
      leader: { name: 'Thợ Săn Tiền Thưởng', stat: 'ad', pct: 24, desc: '+24% Công vật lý cho toàn đội' }
    },
    {
      id: 'tho_san_moi', name: 'Mãnh Thú Rừng Xanh', title: 'Chúa Tể Săn Đêm Móng Vuốt Bạc', role: 'warrior', baseRarity: 3,
      hp: 1420, ad: 304, ap: 0, arm: 34, mr: 30,
      skill: { name: 'Khao Khát Săn Mồi', cd: 2, type: 'assassinate', vfx: 'predator_leap', mult: 2.60, desc: 'Bật Mắt Đỏ Săn Đêm vồ tới xé toạc kẻ địch THẤP MÁU NHẤT bằng song trảo bạc với 260% Công VL!' },
      leader: { name: 'Dây Chuyền Răng Nanh', stat: 'ad', pct: 24, desc: '+24% Công vật lý cho toàn đội' }
    },
    {
      id: 'huyet_vuong', name: 'Bá Tước Huyết Tộc', title: 'Chúa Tể Huyết Hải Bất Tử', role: 'mage', baseRarity: 3,
      hp: 1520, ad: 0, ap: 278, arm: 34, mr: 46,
      skill: { name: 'Máu Độc Truyền Nhiễm', cd: 3, type: 'aoe_all_heal', vfx: 'crimson_plague', mult: 1.66, desc: 'Trải Hồ Máu Đỏ Thẫm dưới chân toàn đội địch, kích nổ Huyết Ấn (166% Công phép) và tự hồi 25% Máu!' },
      leader: { name: 'Khế Ước Huyết Tộc', stat: 'ap', pct: 24, desc: '+24% Công phép cho toàn đội' }
    },
    {
      id: 'phu_thuy_bang', name: 'Phù Thủy Băng Vĩnh Cửu', title: 'Nữ Chúa Kỷ Băng Hà Đen', role: 'mage', baseRarity: 3,
      hp: 1340, ad: 0, ap: 288, arm: 28, mr: 44,
      skill: { name: 'Hầm Mộ Hàn Băng', cd: 2, type: 'aoe_3', vfx: 'frozen_tomb_spikes', mult: 1.94, desc: 'Đóng băng mặt đất triệu hồi Tảng Băng Đen sắc nhọn đâm toạc 3 kẻ địch với 194% Công phép!' },
      leader: { name: 'Lời Nguyền Băng Đen', stat: 'ap', pct: 24, desc: '+24% Công phép cho toàn đội' }
    },
    {
      id: 'khi_khong_lo', name: 'Chiến Giáp Khổng Lồ', title: 'Pháo Đài Thép Mỏ Neo Biển Sâu', role: 'tank', baseRarity: 3,
      hp: 2120, ad: 198, ap: 0, arm: 74, mr: 56,
      skill: { name: 'Thủy Lôi Đại Chấn', cd: 3, type: 'row_front_stun', vfx: 'rocket_grab', mult: 1.78, desc: 'Quăng Mỏ Neo Khổng Lồ kích nổ mạch nước ngầm hất tung toàn bộ HÀNG TRƯỚC địch (178% Công VL) + bật Giáp Biển Sâu!' },
      leader: { name: 'Mỏ Neo Bất Khuất', stat: 'arm', pct: 37, desc: '+37% Giáp & Kháng phép toàn đội' }
    },
    {
      id: 'tinh_linh_gio', name: 'Nữ Thần Gió Lốc', title: 'Thánh Nữ Bão Tố Hộ Vệ', role: 'support', baseRarity: 3,
      hp: 1450, ad: 0, ap: 268, arm: 34, mr: 54,
      skill: { name: 'Gió Mùa Cứu Thế', cd: 3, type: 'heal_shield_all', vfx: 'crescendo_wave', mult: 1.56, desc: 'Thổi bùng Gió Mùa Ngọc Bích hồi máu toàn đội (156% Công phép) và dựng Lá Chắn Phong Tâm!' },
      leader: { name: 'Thuận Gió Xuôi Buồm', stat: 'hp', pct: 24, desc: '+24% Máu tối đa cho toàn đội' }
    },
    {
      id: 'tho_ren_lua', name: 'Thần Rèn Núi Lửa', title: 'Bậc Thầy Đúc Thần Khí Dung Nham', role: 'tank', baseRarity: 3,
      hp: 2150, ad: 204, ap: 0, arm: 75, mr: 60,
      skill: { name: 'Hỏa Dương Hiệu Triệu', cd: 3, type: 'row_front_stun', vfx: 'flame_dragon_dive', mult: 1.80, desc: 'Thổi tù và gọi Thần Dê Dung Nham húc vỡ HÀNG TRƯỚC địch (180% Công VL) và rèn Giáp Lửa hộ thân!' },
      leader: { name: 'Lò Rèn Vĩnh Cửu', stat: 'arm', pct: 38, desc: '+38% Giáp & Kháng phép toàn đội' }
    },

    // --- Bậc Huyền Thoại Cam 6★ ---
    {
      id: 'anh_vu', name: 'Sát Thủ Ảnh Vũ', title: 'Chúa Tể Bóng Tối Dấu Ấn Tử Thần', role: 'warrior', baseRarity: 4,
      hp: 1380, ad: 315, ap: 0, arm: 32, mr: 30,
      skill: { name: 'Dấu Ấn Tử Thần', cd: 2, type: 'assassinate', vfx: 'death_mark_x', mult: 2.65, desc: 'Phân thân biến ảnh khắc chữ X Đỏ Rực lên kẻ địch THẤP MÁU NHẤT, kích nổ 265% Công VL!' },
      leader: { name: 'Thuật Cấm Bóng Tối', stat: 'ad', pct: 25, desc: '+25% Công vật lý cho toàn đội' }
    },
    {
      id: 'phong_ba', name: 'Kiếm Khách Phong Ba', title: 'Kẻ Bất Dung Thứ Lưỡi Kiếm Gió', role: 'warrior', baseRarity: 4,
      hp: 1490, ad: 328, ap: 0, arm: 36, mr: 34,
      skill: { name: 'Trăn Trối Phong Ba', cd: 2, type: 'col_pierce_crit', vfx: 'tornado_slash', mult: 2.45, desc: 'Cuốn Lốc Xoáy Gió hất tung cột dọc rồi chém liên hoàn Trăn Trối trên không (245% Công VL, xuyên 40% Giáp)!' },
      leader: { name: 'Đạo Của Lãng Khách', stat: 'ad', pct: 26, desc: '+26% Công vật lý cho toàn đội' }
    },
    {
      id: 'thoi_gian', name: 'Cậu Bé Thời Gian', title: 'Kẻ Đảo Ngược Dòng Thời Không', role: 'mage', baseRarity: 4,
      hp: 1580, ad: 0, ap: 320, arm: 38, mr: 48,
      skill: { name: 'Đảo Ngược Thời Gian', cd: 3, type: 'aoe_all_heal', vfx: 'chrono_rewind', mult: 1.68, desc: 'Quay ngược kim đồng hồ lượng tử, kích nổ TOÀN BỘ SÂN ĐỊCH (168% Công phép) và tự hồi 30% Máu!' },
      leader: { name: 'Dây Cót Thời Không', stat: 'ap', pct: 26, desc: '+26% Công phép cho toàn đội' }
    },
    {
      id: 'ngo_khong', name: 'Tề Thiên Đại Thánh', title: 'Mỹ Hầu Vương Gậy Như Ý', role: 'warrior', baseRarity: 4,
      hp: 1640, ad: 332, ap: 0, arm: 44, mr: 40,
      skill: { name: 'Lốc Xoáy Thiết Bảng', cd: 2, type: 'aoe_all', vfx: 'monkey_cyclone', mult: 1.82, desc: 'Phóng lớn Gậy Như Ý Hoàng Kim xoay tít 360 độ cuốn lốc vàng lửa hất tung TOÀN BỘ SÂN ĐỊCH (182% Công VL)!' },
      leader: { name: 'Đại Náo Thiên Cung', stat: 'ad', pct: 27, desc: '+27% Công vật lý cho toàn đội' }
    },
    {
      id: 'trieu_van', name: 'Long Kỵ Triệu Vân', title: 'Thần Thương Bạch Ngân Long', role: 'warrior', baseRarity: 4,
      hp: 1680, ad: 322, ap: 0, arm: 46, mr: 42,
      skill: { name: 'Long Kích Bán Nguyệt', cd: 2, type: 'aoe_front_splash', vfx: 'dragon_spear', mult: 2.25, desc: 'Phóng thương hóa Bạch Ngân Long càn quét Hàng Trước (225% Công VL) và giật sét 50% xuống Hàng Sau!' },
      leader: { name: 'Khí Phách Thường Sơn', stat: 'ad', pct: 26, desc: '+26% Công vật lý cho toàn đội' }
    },
    {
      id: 'tho_san_dem', name: 'Thợ Săn Bóng Đêm', title: 'Nữ Thợ Săn Mũi Tên Bạc', role: 'archer', baseRarity: 4,
      hp: 1360, ad: 338, ap: 0, arm: 28, mr: 30,
      skill: { name: 'Giờ Khắc Cuối Cùng', cd: 2, type: 'col_pierce_crit', vfx: 'silver_bolts', mult: 2.48, desc: 'Ẩn mình trong đàn dơi đêm, bắn 3 Mũi Tên Bạc khổng lồ kích nổ Ấn Chuẩn Xác xuyên CỘT DỌC (248% Công VL, bỏ qua 40% Giáp)!' },
      leader: { name: 'Mũi Tên Bạc Diệt Quỷ', stat: 'ad', pct: 27, desc: '+27% Công vật lý cho toàn đội' }
    },
    {
      id: 'nu_hoang_gai', name: 'Pháp Sư Bóng Tối', title: 'Nữ Chúa Hư Không Bất Khả Xâm Phạm', role: 'mage', baseRarity: 4,
      hp: 1460, ad: 0, ap: 336, arm: 32, mr: 48,
      skill: { name: 'Bùng Nổ Hắc Cầu', cd: 2, type: 'assassinate', vfx: 'dark_spheres', mult: 2.68, desc: 'Triệu tập 6 Quả Cầu Hư Không Tím Đen dội liên hoàn hủy diệt kẻ địch THẤP MÁU NHẤT với 268% Công phép!' },
      leader: { name: 'Quyền Lực Tối Thượng', stat: 'ap', pct: 27, desc: '+27% Công phép cho toàn đội' }
    },
    {
      id: 'than_sam', name: 'Lôi Thần Giáng Thế', title: 'Chúa Tể Lôi Đình Cửu Thiên', role: 'mage', baseRarity: 4,
      hp: 1490, ad: 0, ap: 344, arm: 34, mr: 50,
      skill: { name: 'Lôi Điểu Phán Quyết', cd: 2, type: 'assassinate', vfx: 'thunder_bird', mult: 2.72, desc: 'Tụ 5 Lôi Ấn Hoàng Kim hóa Phượng Hoàng Sấm Sét giáng thẳng kết liễu kẻ địch THẤP MÁU NHẤT với 272% Công phép!' },
      leader: { name: 'Uy Nghiêm Lôi Đế', stat: 'ap', pct: 28, desc: '+28% Công phép cho toàn đội' }
    },
    {
      id: 'dao_khach', name: 'Huyết Vũ Đao Khách', title: 'Nữ Sát Thủ Hoa Hồng Đẫm Máu', role: 'warrior', baseRarity: 4,
      hp: 1410, ad: 336, ap: 0, arm: 32, mr: 32,
      skill: { name: 'Bông Sen Tử Thần', cd: 2, type: 'aoe_3', vfx: 'death_lotus_daggers', mult: 2.15, desc: 'Tốc biến xoay tít 360 độ phóng cơn lốc Phi Đao Đỏ Rực găm nát 3 kẻ địch với 215% Công VL!' },
      leader: { name: 'Vũ Điệu Phi Đao', stat: 'ad', pct: 27, desc: '+27% Công vật lý cho toàn đội' }
    },
    {
      id: 'quyen_vuong', name: 'Thần Quyền Hộ Pháp', title: 'Võ Thần Nộ Long Cước', role: 'warrior', baseRarity: 4,
      hp: 1660, ad: 334, ap: 0, arm: 44, mr: 42,
      skill: { name: 'Nộ Long Cước', cd: 2, type: 'col_pierce_crit', vfx: 'dragon_kick', mult: 2.52, desc: 'Phóng Sóng Âm áp sát, tung cú đá Nộ Long Cước hóa Rồng Lửa sút văng mục tiêu xuyên CỘT DỌC (252% Công VL, xuyên 40% Giáp)!' },
      leader: { name: 'Long Quyền Vô Ảnh', stat: 'ad', pct: 27, desc: '+27% Công vật lý cho toàn đội' }
    },
    {
      id: 'xa_thu_vu_tru', name: 'Xạ Thủ Mặt Trời', title: 'Thần Tiễn Quang Minh Bất Tận', role: 'archer', baseRarity: 4,
      hp: 1390, ad: 342, ap: 0, arm: 30, mr: 32,
      skill: { name: 'Mưa Tên Ánh Dương', cd: 2, type: 'col_pierce_crit', vfx: 'sun_arrow_rain', mult: 2.46, desc: 'Giương Đại Cung Mặt Trời bắn Thần Tiễn Hoàng Kim xuyên suốt CỘT DỌC kèm mưa tên ánh sáng (246% Công VL, xuyên 40% Giáp)!' },
      leader: { name: 'Quang Minh Tiễn Trận', stat: 'ad', pct: 27, desc: '+27% Công vật lý cho toàn đội' }
    },
    {
      id: 'thien_than', name: 'Thiên Thần Phán Quyết', title: 'Đôi Cánh Thánh Quang Bất Diệt', role: 'support', baseRarity: 4,
      hp: 1620, ad: 0, ap: 315, arm: 42, mr: 56,
      skill: { name: 'Thánh Kiếm Hộ Mệnh', cd: 3, type: 'heal_shield_all', vfx: 'divine_judgment_wings', mult: 1.62, desc: 'Sải đôi cánh Thánh Quang Hoàng Kim ban Lá Chắn Bất Tử và hồi máu toàn đội (162% Công phép)!' },
      leader: { name: 'Phán Quyết Tối Cao', stat: 'hp', pct: 27, desc: '+27% Máu tối đa cho toàn đội' }
    },
    {
      id: 'bong_ma', name: 'Lưỡi Hái Bóng Đêm', title: 'Tử Thần Lưỡi Hái Ác Mộng', role: 'warrior', baseRarity: 4,
      hp: 1460, ad: 344, ap: 0, arm: 35, mr: 34,
      skill: { name: 'Hoàng Hôn Tử Thần', cd: 2, type: 'assassinate', vfx: 'blood_moon', mult: 2.70, desc: 'Phủ màn đêm kinh hoàng, lao vút từ bóng tối chém Lưỡi Hái Đỏ đoạt mệnh kẻ địch THẤP MÁU NHẤT với 270% Công VL!' },
      leader: { name: 'Ác Mộng Vĩnh Hằng', stat: 'ad', pct: 28, desc: '+28% Công vật lý cho toàn đội' }
    },
    {
      id: 'hoang_de_cat', name: 'Hoàng Đế Hoàng Sa', title: 'Quân Vương Cát Vàng Bất Diệt', role: 'mage', baseRarity: 4,
      hp: 1540, ad: 0, ap: 342, arm: 38, mr: 48,
      skill: { name: 'Phân Chia Thiên Hạ', cd: 2, type: 'aoe_front_splash', vfx: 'desert_storm', mult: 2.28, desc: 'Triệu hồi Chiến Binh Cát Vàng dàn hàng giáo đẩy văng Hàng Trước (228% Công phép) và càn quét 50% xuống Hàng Sau!' },
      leader: { name: 'Hào Quang Đế Vương', stat: 'ap', pct: 28, desc: '+28% Công phép cho toàn đội' }
    },
    {
      id: 'nghe_si_tu_than', name: 'Xạ Thủ Bốn Phát', title: 'Nghệ Sĩ Đạn Hoa Tử Thần', role: 'archer', baseRarity: 4,
      hp: 1380, ad: 348, ap: 0, arm: 29, mr: 31,
      skill: { name: 'Sân Khấu Tử Thần', cd: 2, type: 'back_snipe', vfx: 'sun_arrow_rain', mult: 2.74, desc: 'Mở màn Sân Khấu Tử Thần, khai hỏa Phát Đạn Thứ Tư chí mạng xuyên thẳng chủ lực HÀNG SAU địch với 274% Công VL!' },
      leader: { name: 'Khúc Nhạc Hoàn Hảo', stat: 'ad', pct: 28, desc: '+28% Công vật lý cho toàn đội' }
    },
    {
      id: 'vu_nu_kiem', name: 'Nữ Kiếm Sư Vũ Điệu', title: 'Bậc Thầy Kiếm Thuật Hoàng Gia', role: 'warrior', baseRarity: 4,
      hp: 1560, ad: 340, ap: 0, arm: 40, mr: 38,
      skill: { name: 'Đại Thử Thách Kiếm Vũ', cd: 2, type: 'col_pierce_crit', vfx: 'alpha_strike', mult: 2.54, desc: 'Khắc ấn Hoa Hồng Hoàng Gia, lướt kiếm đâm chuẩn xác 4 điểm yếu xuyên CỘT DỌC (254% Công VL, bỏ qua 40% Giáp)!' },
      leader: { name: 'Danh Dự Kiếm Sư', stat: 'ad', pct: 27, desc: '+27% Công vật lý cho toàn đội' }
    },
    {
      id: 'phap_su_co_ngu', name: 'Đại Pháp Sư Cổ Ngữ', title: 'Kẻ Nắm Giữ Cuộn Giấy Vĩnh Cửu', role: 'mage', baseRarity: 4,
      hp: 1580, ad: 0, ap: 346, arm: 38, mr: 52,
      skill: { name: 'Cổ Ngữ Quá Tải', cd: 2, type: 'aoe_3', vfx: 'thunder_bird', mult: 2.24, desc: 'Mở Cuộn Giấy Vĩnh Cửu giáng bão sấm Cổ Ngữ Lam nổ dây chuyền lên 3 kẻ địch với 224% Công phép!' },
      leader: { name: 'Bậc Thầy Cổ Ngữ', stat: 'ap', pct: 28, desc: '+28% Công phép cho toàn đội' }
    },

    // --- Bậc Thần Thoại Đỏ Rồng 7★ ---
    {
      id: 'nguyet_anh', name: 'Diana Huyết Nguyệt', title: 'Nữ Hoàng Trăng Máu Bóng Đêm', role: 'mage', baseRarity: 5,
      hp: 1760, ad: 0, ap: 358, arm: 45, mr: 55,
      skill: { name: 'Trăng Non Huyết Nguyệt', cd: 2, type: 'aoe_all', vfx: 'blood_moon', mult: 1.85, desc: 'Chém sóng Trăng Lưỡi Liềm đỏ rực quét TOÀN BỘ KẺ ĐỊCH (185% Công phép) + gọi 3 cầu trăng hộ thể!' },
      leader: { name: 'Uy Quyền Huyết Nguyệt', stat: 'all', pct: 26, desc: '+26% Toàn bộ Máu, Công VL & Công Phép cả đội' }
    },
    {
      id: 'quy_kiem', name: 'Quỷ Kiếm Hắc Ám', title: 'Chiến Thần Quỷ Vương Tận Thế', role: 'warrior', baseRarity: 5,
      hp: 1920, ad: 365, ap: 0, arm: 52, mr: 50,
      skill: { name: 'Chiến Binh Tận Thế', cd: 2, type: 'aoe_all_heal', vfx: 'world_ender', mult: 1.82, desc: 'Bung đôi cánh Quỷ Vương phủ bóng tối, bổ Đại Kiếm Máu nổ TOÀN SÂN ĐỊCH (182% Công VL) và hút đầy 25% Máu!' },
      leader: { name: 'Huyết Ấn Tận Thế', stat: 'all', pct: 28, desc: '+28% Toàn bộ Máu, Công VL & Công Phép cả đội' }
    },
    {
      id: 'lu_bo', name: 'Chiến Thần Vô Song', title: 'Chiến Thần Phương Thiên Họa Kích', role: 'warrior', baseRarity: 5,
      hp: 1960, ad: 372, ap: 0, arm: 54, mr: 48,
      skill: { name: 'Chiến Thần Giáng Thế', cd: 2, type: 'aoe_all_heal', vfx: 'halberd_conqueror', mult: 1.88, desc: 'Bùng nổ Huyết Long Chiến Thần, bổ Phương Thiên Họa Kích hủy diệt TOÀN SÂN ĐỊCH (188% Công VL) và hút 25% Máu!' },
      leader: { name: 'Thiên Hạ Vô Song', stat: 'all', pct: 29, desc: '+29% Toàn bộ Máu, Công VL & Công Phép cả đội' }
    },
    {
      id: 'dieu_thuyen', name: 'Tuyệt Sắc Băng Vũ', title: 'Nữ Hoàng Bão Tuyết Liên Hoa', role: 'mage', baseRarity: 5,
      hp: 1740, ad: 0, ap: 368, arm: 44, mr: 58,
      skill: { name: 'Bão Tuyết Liên Hoa', cd: 2, type: 'aoe_all', vfx: 'blizzard_lotus', mult: 1.86, desc: 'Khai nở Đại Pháp Trận Hoa Sen Băng trút mưa băng trùy đóng băng TOÀN BỘ SÂN ĐỊCH (186% Công phép)!' },
      leader: { name: 'Tuyệt Thế Hàn Băng', stat: 'all', pct: 28, desc: '+28% Toàn bộ Máu, Công VL & Công Phép cả đội' }
    },
    {
      id: 'song_kiem', name: 'Kiếm Ma Song Tuyệt', title: 'Linh Hồn Song Kiếm Đỏ Lam', role: 'warrior', baseRarity: 5,
      hp: 1940, ad: 376, ap: 0, arm: 52, mr: 52,
      skill: { name: 'Đoạt Mệnh Song Kiếm', cd: 2, type: 'aoe_all_heal', vfx: 'tornado_slash', mult: 1.90, desc: 'Xuất hồn lướt chớp xuyên không, hợp bích Song Kiếm Đỏ-Lam trảm TOÀN SÂN ĐỊCH (190% Công VL) và hút 25% Máu!' },
      leader: { name: 'Kiếm Hồn Bất Diệt', stat: 'all', pct: 30, desc: '+30% Toàn bộ Máu, Công VL & Công Phép cả đội' }
    },
    {
      id: 'rong_than', name: 'Long Vương Tinh Tú', title: 'Chúa Tể Ngân Hà Thần Long', role: 'mage', baseRarity: 5,
      hp: 1860, ad: 0, ap: 378, arm: 48, mr: 60,
      skill: { name: 'Thiên Hà Sụp Đổ', cd: 2, type: 'aoe_all', vfx: 'inferno_meteor', mult: 1.92, desc: 'Triệu hồi Đại Tinh Vân Ngân Hà giáng xuống giữa chiến trường, chấn nổ TOÀN BỘ SÂN ĐỊCH (192% Công phép)!' },
      leader: { name: 'Đấng Kiến Tạo Tinh Cầu', stat: 'all', pct: 30, desc: '+30% Toàn bộ Máu, Công VL & Công Phép cả đội' }
    }
  ],

  // Hệ Thống Trang Bị Chuẩn MOBA: 8 Mảnh Nhỏ Sơ Cấp (ghép dần lên) -> 16 Trang Bị Hoàn Chỉnh 3★ -> 7★ (Rèn +1 -> +15)
  EQUIPS: [
    // --- BẬC 0 (2★ TRẮNG): 8 MẢNH TRANG BỊ NHỎ SƠ CẤP (Rơi từ Đi Săn/Thám Hiểm & bán tại Cửa Hàng để ghép lên đồ lớn!) ---
    { id: 'eq_dao_gam',         name: 'Đoản Kiếm Sắt',                 rarity: 0, isFragment: true, hp: 0,    ad: 42,  ap: 0,   arm: 0,   mr: 0,   price: 1500,   passive: 'Mảnh sơ cấp: Mặc tạm hoặc ghép lên Kiếm Dài Doran, Đại Kiếm B.F.' },
    { id: 'eq_cuoc_chim',       name: 'Cuốc Chim Chiến',               rarity: 0, isFragment: true, hp: 0,    ad: 62,  ap: 0,   arm: 0,   mr: 0,   price: 2200,   passive: 'Mảnh sơ cấp: Ghép lên Cung Xanh Vĩnh Cửu, Đại Kiếm B.F, Vô Cực.' },
    { id: 'eq_sach_cu',         name: 'Sách Cổ Ma Pháp',               rarity: 0, isFragment: true, hp: 0,    ad: 0,   ap: 48,  arm: 0,   mr: 0,   price: 1500,   passive: 'Mảnh sơ cấp: Mặc tạm hoặc ghép lên Nhẫn Pha Lê Doran, Trượng Hư Không.' },
    { id: 'eq_gay_phep',        name: 'Đũa Phép Bùng Nổ',              rarity: 0, isFragment: true, hp: 0,    ad: 0,   ap: 68,  arm: 0,   mr: 0,   price: 2200,   passive: 'Mảnh sơ cấp: Ghép lên Trượng Rylai, Trượng Trường Sinh, Mũ Rabadon.' },
    { id: 'eq_hong_ngoc',       name: 'Hồng Ngọc Sinh Mệnh',           rarity: 0, isFragment: true, hp: 260,  ad: 0,   ap: 0,   arm: 0,   mr: 0,   price: 1500,   passive: 'Mảnh sơ cấp: Tăng Máu & ghép lên Kiếm/Nhẫn Doran, Giáp Lửa, Rylai.' },
    { id: 'eq_giap_vai',        name: 'Giáp Vải Hộ Thân',              rarity: 0, isFragment: true, hp: 0,    ad: 0,   ap: 0,   arm: 22,  mr: 0,   price: 1500,   passive: 'Mảnh sơ cấp: Tăng Giáp & ghép lên Giáp Lửa, Khiên Randuin, Giáp Gai.' },
    { id: 'eq_ao_khang',        name: 'Áo Choàng Kháng Phép',          rarity: 0, isFragment: true, hp: 0,    ad: 0,   ap: 0,   arm: 0,   mr: 22,  price: 1500,   passive: 'Mảnh sơ cấp: Tăng Kháng Phép & ghép lên Dây Chuyền Banshee, Giáp Thiên Thần.' },
    { id: 'eq_gang_chi_mang',   name: 'Găng Tay Chí Mạng',             rarity: 0, isFragment: true, hp: 80,   ad: 35,  ap: 0,   arm: 0,   mr: 0,   price: 2000,   passive: 'Mảnh sơ cấp: Ghép lên Đại Kiếm B.F và Vô Cực Đại Kiếm.' },

    // --- BẬC 1 (3★ LỤC): GHÉP TỪ 2 MẢNH NHỎ SƠ CẤP ---
    { id: 'eq_kiem_dai',        name: 'Kiếm Dài Doran',                rarity: 1, recipe: ['eq_dao_gam', 'eq_hong_ngoc'],                       craftGold: 800,   hp: 120,  ad: 72,  ap: 0,   arm: 0,   mr: 0,   price: 4000,   eff: 'lifesteal_sm', passive: 'Nội tại: Hút 5% máu trên đòn đánh vật lý.' },
    { id: 'eq_nhan_phep',       name: 'Nhẫn Pha Lê Doran',             rarity: 1, recipe: ['eq_sach_cu', 'eq_hong_ngoc'],                       craftGold: 800,   hp: 120,  ad: 0,   ap: 76,  arm: 0,   mr: 0,   price: 4000,   eff: 'mana_spark',   passive: 'Nội tại: 25% cơ hội +1 Nộ ngay đầu trận.' },
    { id: 'eq_giap_lua',        name: 'Giáp Lửa Thái Dương',           rarity: 1, recipe: ['eq_hong_ngoc', 'eq_giap_vai'],                      craftGold: 800,   hp: 420,  ad: 0,   ap: 0,   arm: 28,  mr: 12,  price: 4000,   eff: 'sunfire',      passive: 'Nội tại Hỏa Giáp: Thiêu đốt kẻ địch đối diện mỗi lượt!' },

    // --- BẬC 2 (4★ LAM): GHÉP TỪ TRANG BỊ LỤC & MẢNH NHỎ ---
    { id: 'eq_cung_xanh',       name: 'Cung Xanh Vĩnh Cửu',            rarity: 2, recipe: ['eq_kiem_dai', 'eq_cuoc_chim'],                      craftGold: 4500,  hp: 150,  ad: 165, ap: 0,   arm: 0,   mr: 0,   price: 15000,  eff: 'armor_pen',    passive: 'Nội tại Xuyên Phá: Đòn đánh bỏ qua 30% Giáp vật lý!' },
    { id: 'eq_truong_bang',     name: 'Trượng Pha Lê Rylai',           rarity: 2, recipe: ['eq_gay_phep', 'eq_hong_ngoc'],                      craftGold: 4500,  hp: 360,  ad: 0,   ap: 160, arm: 0,   mr: 18,  price: 15000,  eff: 'chill',        passive: 'Nội tại Sương Giá: Tuyệt kỹ làm đóng băng giảm 15% Công địch!' },
    { id: 'eq_khien_bang',      name: 'Khiên Hiệp Sĩ Randuin',         rarity: 2, recipe: ['eq_giap_lua', 'eq_giap_vai'],                       craftGold: 4500,  hp: 780,  ad: 0,   ap: 0,   arm: 55,  mr: 28,  price: 15000,  eff: 'crit_guard',   passive: 'Nội tại Thép Lạnh: Giảm 25% sát thương Chí Mạng nhận vào!' },
    { id: 'eq_day_chuyen',      name: 'Dây Chuyền Chữ Thập Banshee',   rarity: 2, recipe: ['eq_nhan_phep', 'eq_ao_khang'],                      craftGold: 4500,  hp: 680,  ad: 0,   ap: 75,  arm: 18,  mr: 58,  price: 15000,  eff: 'start_shield', passive: 'Nội tại Màn Chắn: Bật Khiên Kháng Phép 14% Máu đầu trận!' },

    // --- BẬC 3 (5★ TÍM): GHÉP TỪ TRANG BỊ LAM & MẢNH NHỎ ---
    { id: 'eq_kiem_bf',         name: 'Đại Kiếm B.F',                  rarity: 3, recipe: ['eq_cuoc_chim', 'eq_dao_gam', 'eq_gang_chi_mang'],   craftGold: 15000, hp: 0,    ad: 335, ap: 0,   arm: 15,  mr: 0,   price: 48000,  eff: 'crit_rate',    passive: 'Nội tại Sắc Bén: +12% Tỉ lệ Chí Mạng!' },
    { id: 'eq_truong_ts',       name: 'Trượng Trường Sinh',            rarity: 3, recipe: ['eq_truong_bang', 'eq_gay_phep'],                    craftGold: 15000, hp: 480,  ad: 0,   ap: 315, arm: 10,  mr: 30,  price: 48000,  eff: 'regen',        passive: 'Nội tại Vĩnh Cửu: Tự hồi 7% Máu tối đa mỗi khi đến lượt!' },
    { id: 'eq_giap_gai',        name: 'Giáp Gai Phản Đòn',             rarity: 3, recipe: ['eq_khien_bang', 'eq_giap_vai'],                     craftGold: 15000, hp: 1550, ad: 0,   ap: 0,   arm: 96,  mr: 45,  price: 48000,  eff: 'thorn',        passive: 'Nội tại Phản Gai: Phản lại 24% sát thương về kẻ tấn công!' },
    { id: 'eq_truong_hu_khong', name: 'Quyền Trượng Đầu Lâu Hư Không', rarity: 3, recipe: ['eq_gay_phep', 'eq_sach_cu', 'eq_ao_khang'],         craftGold: 16000, hp: 300,  ad: 0,   ap: 350, arm: 0,   mr: 35,  price: 52000,  eff: 'magic_pen',    passive: 'Nội tại Hư Không: Đòn phép xuyên thủng 35% Kháng Phép!' },

    // --- BẬC 4 (6★ CAM HUYỀN THOẠI): GHÉP TỪ TRANG BỊ TÍM & LAM ---
    { id: 'eq_song_kiem',       name: 'Song Kiếm Tai Ương',            rarity: 4, recipe: ['eq_kiem_dai', 'eq_truong_bang', 'eq_gay_phep'],     craftGold: 38000, hp: 500,  ad: 250, ap: 490, arm: 22,  mr: 25,  price: 135000, eff: 'spellblade',   passive: 'Nội tại Kiếm Phép: Đòn đánh kèm thêm 20% sát thương phép!' },
    { id: 'eq_vo_cuc',          name: 'Vô Cực Đại Kiếm',               rarity: 4, recipe: ['eq_kiem_bf', 'eq_cuoc_chim', 'eq_gang_chi_mang'],   craftGold: 38000, hp: 350,  ad: 580, ap: 0,   arm: 25,  mr: 0,   price: 135000, eff: 'infinity_crit',passive: 'Nội tại Vô Cực: +15% Chí Mạng & nâng sát thương Chí Mạng lên 215%!' },
    { id: 'eq_giap_thien_than', name: 'Giáp Thiên Thần Hộ Mệnh',       rarity: 4, recipe: ['eq_kiem_bf', 'eq_khien_bang', 'eq_ao_khang'],       craftGold: 38000, hp: 2550, ad: 0,   ap: 0,   arm: 142, mr: 128, price: 135000, eff: 'revive',       passive: 'Nội tại Hộ Mệnh: Tướng gục ngã tự HỒI SINH 1 lần với 40% Máu!' },

    // --- BẬC 5 (7★ ĐỎ THẦN KHÍ): ĐỈNH CAO HỢP THÀNH TỪ TRANG BỊ CAM/TÍM/LAM ---
    { id: 'eq_huyet_kiem',      name: 'Huyết Kiếm Tối Thượng',         rarity: 5, recipe: ['eq_vo_cuc', 'eq_cung_xanh', 'eq_kiem_dai'],         craftGold: 95000, hp: 1250, ad: 930, ap: 0,   arm: 60,  mr: 48,  price: 380000, eff: 'bloodthirst',  passive: 'Nội tại Huyết Kiếm: Hút 20% Máu mỗi đòn đánh & tràn thành Khiên!' },
    { id: 'eq_mu_phu_thuy',     name: 'Mũ Phù Thủy Rabadon',           rarity: 5, recipe: ['eq_truong_ts', 'eq_truong_hu_khong', 'eq_gay_phep'],craftGold: 95000, hp: 1300, ad: 0,   ap: 980, arm: 45,  mr: 75,  price: 380000, eff: 'rabadon',      passive: 'Nội tại Tuyệt Đỉnh: Khuếch đại thêm +25% tổng Công Phép!' }
  ],

  // KÍCH HỆ VAI TRÒ & DUYÊN PHẬN ANH HÙNG (Tự động bật khi xếp chung vào đội hình 5 người!)
  CLASS_SYNERGIES: [
    { role: 'tank',    min: 2, name: 'Thành Đồng Vách Sắt',  color: '#60a5fa', bonus: { shieldPct: 18, armPct: 18 }, desc: '2+ Đỡ Đòn: +18% Giáp & tạo Khiên 18% Máu đầu trận' },
    { role: 'warrior', min: 2, name: 'Cuồng Huyết Đấu Sĩ',   color: '#f97316', bonus: { adPct: 16, lifesteal: 0.10 }, desc: '2+ Đấu Sĩ: +16% Công VL & +10% Hút máu toàn đội' },
    { role: 'archer',  min: 2, name: 'Bách Phát Bách Trúng', color: '#facc15', bonus: { critRate: 0.14, adPct: 12 }, desc: '2+ Xạ Thủ: +14% Chí mạng & +12% Công VL toàn đội' },
    { role: 'mage',    min: 2, name: 'Cộng Hưởng Ma Pháp',   color: '#c084fc', bonus: { apPct: 18, startMp: 1 }, desc: '2+ Pháp Sư: +18% Công Phép & +1 Nộ khởi đầu' },
    { role: 'support', min: 2, name: 'Thánh Ca Bảo Hộ',      color: '#4ade80', bonus: { hpPct: 18, regenPct: 0.06 }, desc: '2+ Hỗ Trợ: +18% Máu & hồi 6% Máu mỗi lượt' },
    { role: 'all5',    min: 5, name: 'Liên Minh Ngũ Hành',   color: '#fde047', bonus: { hpPct: 15, adPct: 15, apPct: 15, armPct: 15 }, desc: 'Đủ 5 Hệ Phái: +15% Toàn bộ Công, Thủ & Máu cả đội!' }
  ],

  HERO_BONDS: [
    { id: 'b_vosong',   name: 'Vô Song Tuyệt Sắc',     heroes: ['lu_bo', 'dieu_thuyen'],             bonus: { adPct: 18, apPct: 18, lifesteal: 0.12 }, desc: 'Lữ Bố + Điêu Thuyền: +18% Công & +12% Hút máu' },
    { id: 'b_songkiem', name: 'Huynh Đệ Song Kiếm',    heroes: ['phong_ba', 'song_kiem'],            bonus: { critRate: 0.16, adPct: 18 },             desc: 'Phong Ba + Kiếm Ma: +16% Chí mạng & +18% Công VL' },
    { id: 'b_taydu',    name: 'Thần Thoại Phương Đông',heroes: ['ngo_khong', 'ho_ly', 'ky_si_rong'], bonus: { hpPct: 20, adPct: 16, apPct: 16 },      desc: 'Đại Thánh + Hồ Ly + Long Nữ: +20% Máu & +16% Công' },
    { id: 'b_anhsang',  name: 'Thánh Quang Công Lý',   heroes: ['cong_ly', 'quang_cau', 'thien_than'], bonus: { shieldPct: 22, armPct: 20 },          desc: 'Công Lý + Tiểu Thư + Thiên Thần: Khiên 22% Máu & +20% Giáp' },
    { id: 'b_bongdem',  name: 'Ám Ảnh Đoạt Mệnh',      heroes: ['anh_vu', 'bong_ma'],                bonus: { adPct: 20, critRate: 0.12 },             desc: 'Ảnh Vũ + Lưỡi Hái Đêm: +20% Công VL & +12% Chí mạng' },
    { id: 'b_hoangsa',  name: 'Đế Chế Hoàng Sa',       heroes: ['hoang_de_cat', 'than_ca_sau'],      bonus: { apPct: 20, armPct: 22 },                 desc: 'Hoàng Đế Cát + Thần Cá Sấu: +20% Công Phép & +22% Giáp' },
    { id: 'b_longtoc',  name: 'Long Tộc Giáng Thế',    heroes: ['rong_than', 'trieu_van'],           bonus: { startMp: 1, adPct: 16, apPct: 16 },      desc: 'Long Vương + Triệu Vân: +1 Nộ khởi đầu & +16% Công' },
    { id: 'b_xathu',    name: 'Tuyệt Đỉnh Xạ Kích',    heroes: ['nghe_si_tu_than', 'phao_thu'],      bonus: { critRate: 0.15, adPct: 16 },             desc: 'Xạ Thủ Bốn Phát + Pháo Thủ: +15% Chí mạng & +16% Công VL' },
    { id: 'b_congu',    name: 'Thời Không Cổ Ngữ',     heroes: ['phap_su_co_ngu', 'thoi_gian'],      bonus: { apPct: 24 },                             desc: 'Pháp Sư Cổ Ngữ + Cậu Bé Thời Gian: +24% Công Phép' },
    { id: 'b_bangha',   name: 'Nữ Hoàng Băng Tuyết',   heroes: ['cung_bang', 'phu_thuy_bang'],       bonus: { hpPct: 16, apPct: 16 },                  desc: 'Nữ Cung Băng + Phù Thủy Băng: +16% Máu & +16% Công Phép' }
  ],

  // 5 PHÉP BỔ TRỢ CHỦ ĐỘNG BẤM TAY TRỰC TIẾP GIỮA TRẬN ĐẤU!
  SUMMONER_SPELLS: [
    { id: 'ignite',  name: 'Thiêu Đốt',    cd: 3, color: '#f97316', icon: '🔥', desc: 'Đốt lửa chuẩn bằng 28% Máu hiện tại lên kẻ địch nguy hiểm nhất & làm Mù!' },
    { id: 'heal',    name: 'Hồi Máu',      cd: 3, color: '#4ade80', icon: '💚', desc: 'Hồi tức thì 28% Máu tối đa cho toàn bộ đồng đội đang chiến đấu!' },
    { id: 'barrier', name: 'Lá Chắn Vàng', cd: 3, color: '#facc15', icon: '🛡️', desc: 'Phủ Khiên Hoàng Kim dày 32% Máu tối đa cho tất cả đồng đội!' },
    { id: 'clarity', name: 'Tụ Nộ Tốc',    cd: 4, color: '#38bdf8', icon: '⚡', desc: 'Nạp ngay +2 Nộ (Mana) cho toàn đội để đồng loạt tung Tuyệt Kỹ!' },
    { id: 'exhaust', name: 'Kiệt Sức',     cd: 3, color: '#c084fc', icon: '⛓️', desc: 'Trói xích toàn bộ địch: giảm 35% đòn đánh kế & rút 1 Nộ của địch!' }
  ],

  // 2 ĐẠI BOSS THẾ GIỚI MOBA (Săn hàng ngày tích lũy sát thương nhận rương khủng)
  WORLD_BOSSES: [
    {
      id: 'boss_elder_dragon',
      name: 'Rồng Ngàn Tuổi Hỏa Ngục',
      title: 'Chúa Tể Long Viêm Phần Thiên',
      color: '#f97316',
      hp: 2500000,
      ad: 1650,
      ap: 1650,
      arm: 180,
      mr: 180,
      vfx: 'flame_dragon_dive',
      skillName: 'Hơi Thở Rồng Ngàn Tuổi',
      desc: 'Khè biển lửa thiêu đốt toàn bộ 6 ô chiến trường. Đánh càng đau nhận Vàng, Búa Rèn Đồ & Ngọc Đỏ càng lớn!',
      milestones: [
        { dmg: 150000,  gold: 80000,  gems: 150, hammers: 3, label: 'Mốc Đồng' },
        { dmg: 500000,  gold: 180000, gems: 350, hammers: 6, label: 'Mốc Bạc' },
        { dmg: 1200000, gold: 350000, gems: 700, hammers: 12, equipId: 'eq_vo_cuc', label: 'Mốc Vàng' },
        { dmg: 2500000, gold: 800000, gems: 1500, hammers: 25, equipId: 'eq_huyet_kiem', label: 'Diệt Long' }
      ]
    },
    {
      id: 'boss_void_baron',
      name: 'Baron Hư Không Cửu Đầu',
      title: 'Bạo Chúa Vực Thẳm Ăn Mòn',
      color: '#a855f7',
      hp: 3800000,
      ad: 2150,
      ap: 2150,
      arm: 220,
      mr: 220,
      vfx: 'venom_spray_bolts',
      skillName: ' Đại Hồng Thủy Axit Hư Không',
      desc: 'Phun mưa axit ăn mòn toàn sân & triệu hồi gai độc hư không. Rơi Mũ Phù Thủy, Đá Vĩnh Cửu & Vé Trang Phục!',
      milestones: [
        { dmg: 250000,  gold: 120000, gems: 200, hammers: 4, label: 'Mốc Đồng' },
        { dmg: 900000,  gold: 260000, gems: 450, hammers: 9, label: 'Mốc Bạc' },
        { dmg: 2000000, gold: 520000, gems: 900, hammers: 16, equipId: 'eq_giap_thien_than', label: 'Mốc Vàng' },
        { dmg: 3800000, gold: 1200000, gems: 2000, hammers: 35, equipId: 'eq_mu_phu_thuy', label: 'Sát Baron' }
      ]
    }
  ],

  // 6 TRANG PHỤC THẦN THOẠI SIÊU VIỆT (Đổi ngoại hình thẻ 3D tràn khung + Cộng chỉ số vĩnh viễn!)
  SKINS: [
    { id: 'skin_phong_ba_cyber',   heroId: 'phong_ba',    name: 'Phong Ba: Siêu Phẩm Công Nghệ',   color: '#fb923c', bonusPct: 12, priceGems: 1200, desc: 'Giáp Cyber Cam Neon & kiếm plasma siêu tốc (+12% Công & Máu cho Phong Ba).' },
    { id: 'skin_ngo_khong_inferno',heroId: 'ngo_khong',   name: 'Đại Thánh: Hỏa Ngục Phần Thiên',  color: '#ef4444', bonusPct: 12, priceGems: 1200, desc: 'Chiến giáp Dung Nham & Thiết Bảng Lửa Địa Ngục (+12% Công & Máu cho Đại Thánh).' },
    { id: 'skin_lu_bo_gold',       heroId: 'lu_bo',       name: 'Chiến Thần: Hoàng Kim Long Đế',   color: '#facc15', bonusPct: 15, priceGems: 1800, desc: 'Long bào Bạch Kim Hoàng Đế & Họa Kích Sấm Vàng (+15% Toàn chỉ số cho Lữ Bố).' },
    { id: 'skin_dieu_thuyen_sakura',heroId:'dieu_thuyen', name: 'Băng Vũ: Huyền Vũ Hoa Anh Đào',   color: '#f472b6', bonusPct: 15, priceGems: 1800, desc: 'Lụa Hoa Anh Đào Đêm Trăng & Bão Hoa Pha Lê (+15% Toàn chỉ số cho Băng Vũ).' },
    { id: 'skin_quang_cau_cosmic', heroId: 'quang_cau',   name: 'Tiểu Thư: Nữ Thần Vũ Trụ',        color: '#818cf8', bonusPct: 12, priceGems: 1000, desc: 'Vương miện Tinh Vân Ngân Hà & Trượng Ánh Sao (+12% Công Phép & Máu cho Tiểu Thư).' },
    { id: 'skin_quy_kiem_mecha',   heroId: 'quy_kiem',    name: 'Quỷ Kiếm: Chiến Giáp Thần Quang', color: '#38bdf8', bonusPct: 15, priceGems: 1800, desc: 'Đôi cánh Cơ Giáp Thiên Thần & Đại Kiếm Năng Lượng (+15% Toàn chỉ số cho Quỷ Kiếm).' }
  ],

  // 15 Đội Tuyển Huyền Thoại tranh Cúp Chiến Thần 16 Đội (Vòng 1/8 -> Tứ Kết -> Bán Kết -> Chung Kết)
  CUP_TEAMS: [
    { name: 'Biệt Đội Trinh Sát Nấm',  power: 28000,  lv: 32, lineup: ['hoang_tu', 'cong_ly', 'nam_doc', 'cung_bang', 'tinh_tu'] },
    { name: 'Hộ Vệ Thảo Nguyên Băng',  power: 35000,  lv: 38, lineup: ['nguoi_da', 'ho_ve_anh_sang', 'ba_vuong', 'phu_thuy_bang', 'cam_ca'] },
    { name: 'Hải Tặc Đại Dương Đen',   power: 44000,  lv: 45, lineup: ['khi_khong_lo', 'nguoi_may', 'sung_hai_tac', 'than_bai', 'cai_nguc'] },
    { name: 'Thần Rèn Đỉnh Núi Lửa',   power: 52000,  lv: 52, lineup: ['tho_ren_lua', 'ky_si_rong', 'hoa_vuong', 'xa_thu_phao', 'tinh_linh_gio'] },
    { name: 'Sát Thủ Bóng Đêm Hội',    power: 65000,  lv: 60, lineup: ['may_cat', 'anh_vu', 'bong_ma', 'dao_khach', 'chuot_doc'] },
    { name: 'Vương Triều Hoàng Sa',    power: 78000,  lv: 68, lineup: ['than_ca_sau', 'ho_ve_rung', 'hoang_de_cat', 'nha_tham_hiem', 'tinh_tu'] },
    { name: 'Cung Điện Ánh Sáng',      power: 92000,  lv: 75, lineup: ['cong_ly', 'thai_duong', 'vu_nu_kiem', 'tay_sung', 'quang_cau'] },
    { name: 'Hội Pháp Sư Cổ Ngữ',      power: 108000, lv: 82, lineup: ['ho_ve_anh_sang', 'phap_su_co_ngu', 'thoi_gian', 'nu_hoang_gai', 'cam_ca'] },
    { name: 'Thợ Săn Huyết Nguyệt',    power: 125000, lv: 88, lineup: ['tho_san_moi', 'huyet_vuong', 'tho_san_dem', 'nghe_si_tu_than', 'cai_nguc'] },
    { name: 'Hoa Quả Sơn Đại Thánh',   power: 142000, lv: 92, lineup: ['ky_si_rong', 'ngo_khong', 'quyen_vuong', 'ho_ly', 'tinh_linh_gio'] },
    { name: 'Thần Thương Thường Sơn',  power: 162000, lv: 96, lineup: ['thai_duong', 'trieu_van', 'kiem_thanh', 'xa_thu_vu_tru', 'thien_than'] },
    { name: 'Song Kiếm Đoạt Hồn',      power: 185000, lv: 102,lineup: ['khi_khong_lo', 'phong_ba', 'song_kiem', 'phao_thu', 'tinh_linh_gio'] },
    { name: 'Lôi Đình Cửu Thiên',      power: 210000, lv: 110,lineup: ['tho_ren_lua', 'than_sam', 'nguyet_anh', 'nghe_si_tu_than', 'thien_than'] },
    { name: 'Quỷ Vương Tận Thế',       power: 238000, lv: 120,lineup: ['may_cat', 'quy_kiem', 'bong_ma', 'rong_than', 'cai_nguc'] },
    { name: 'Đế Vương Vô Song ZELDA',  power: 275000, lv: 130,lineup: ['lu_bo', 'song_kiem', 'dieu_thuyen', 'rong_than', 'thien_than'] }
  ],

  // 8 Khu Vực Đi Săn (Gặp gỡ trọn bộ 60 vị tướng!)
  CHAPTERS: [
    {
      id: 0, name: 'Khu 1: Rừng Chạng Vạng', energy: 6, matDrop: 0,
      stages: [
        { name: '1-1 Đồn Gác Rừng Sâu',      lv: 3,  gold: 1800, exp: 35, enemies: ['linh_khien', 'linh_phep', 'linh_khien'], equipDrop: 'eq_kiem_dai' },
        { name: '1-2 Bãi Nấm Bí Ẩn',         lv: 6,  gold: 2400, exp: 45, enemies: ['linh_khien', 'ho_ve_rung', 'linh_phep', 'nam_doc'], equipDrop: 'eq_nhan_phep' },
        { name: '1-3 Doanh Trại Hoàng Tử',   lv: 10, gold: 3200, exp: 60, enemies: ['ho_ve_rung', 'hoang_tu', 'xa_thu_phao', 'nam_doc'], equipDrop: 'eq_giap_lua' },
        { name: '1-4 BOSS: Trinh Sát Nấm Độc', lv: 15, boss: true, gold: 5500, exp: 95, enemies: ['hoang_tu', 'cong_ly', 'tay_sung', 'nam_doc', 'tinh_tu'], heroDrop: 'nam_doc', equipDrop: 'eq_cung_xanh' }
      ]
    },
    {
      id: 1, name: 'Khu 2: Thảo Nguyên Băng', energy: 8, matDrop: 1,
      stages: [
        { name: '2-1 Hẻm Núi Cuồng Nộ',   lv: 20, gold: 5000,  exp: 85,  enemies: ['nguoi_may', 'ba_vuong', 'xa_thu_phao', 'cung_bang', 'linh_phep'], equipDrop: 'eq_truong_bang' },
        { name: '2-2 Cầu Băng Vĩnh Cửu',  lv: 26, gold: 6500,  exp: 105, enemies: ['cong_ly', 'chien_than', 'tay_sung', 'cung_bang', 'cam_ca'], equipDrop: 'eq_khien_bang' },
        { name: '2-3 Tháp Canh Chim Ưng', lv: 32, gold: 8000,  exp: 125, enemies: ['khi_khong_lo', 'ba_vuong', 'ung_nhan', 'cung_bang', 'tinh_linh_gio'], equipDrop: 'eq_day_chuyen' },
        { name: '2-4 BOSS: Chiến Vương Bất Tử', lv: 38, boss: true, gold: 13000, exp: 180, enemies: ['cong_ly', 'ba_vuong', 'thai_duong', 'cung_bang', 'cam_ca'], heroDrop: 'ba_vuong', equipDrop: 'eq_kiem_bf' }
      ]
    },
    {
      id: 2, name: 'Khu 3: Sòng Bài & Hoàng Sa', energy: 10, matDrop: 2,
      stages: [
        { name: '3-1 Thung Lũng Hoàng Sa', lv: 45, gold: 11500, exp: 165, enemies: ['than_ca_sau', 'may_cat', 'nha_tham_hiem', 'than_bai', 'cam_ca'], equipDrop: 'eq_truong_ts' },
        { name: '3-2 Đền Cửu Vĩ Hồ',       lv: 52, gold: 15000, exp: 195, enemies: ['tho_ren_lua', 'kiem_thanh', 'phao_thu', 'ho_ly', 'tinh_tu'], equipDrop: 'eq_giap_gai' },
        { name: '3-3 Đấu Trường Huyết Phủ', lv: 60, gold: 18500, exp: 230, enemies: ['may_cat', 'than_ca_sau', 'kiem_thanh', 'hoa_vuong', 'tinh_linh_gio'], equipDrop: 'eq_truong_hu_khong' },
        { name: '3-4 BOSS: Kiếm Thánh Vô Ảnh', lv: 68, boss: true, gold: 29000, exp: 320, enemies: ['may_cat', 'kiem_thanh', 'than_bai', 'phao_thu', 'cam_ca'], heroDrop: 'kiem_thanh', equipDrop: 'eq_song_kiem' }
      ]
    },
    {
      id: 3, name: 'Khu 4: Tháp Thời Không', energy: 12, matDrop: 3,
      stages: [
        { name: '4-1 Đỉnh Đồi Phong Ba',    lv: 76,  gold: 27000, exp: 300, enemies: ['thai_duong', 'phong_ba', 'vu_nu_kiem', 'nha_tham_hiem', 'cam_ca'], equipDrop: 'eq_vo_cuc' },
        { name: '4-2 Tháp Đồng Hồ Ngược',   lv: 85,  gold: 35000, exp: 360, enemies: ['than_ca_sau', 'trieu_van', 'thoi_gian', 'tho_san_dem', 'tinh_tu'], equipDrop: 'eq_giap_thien_than' },
        { name: '4-3 Giáo Đường Bóng Đêm',  lv: 94,  gold: 44000, exp: 420, enemies: ['may_cat', 'anh_vu', 'bong_ma', 'nu_hoang_gai', 'cam_ca'], equipDrop: 'eq_song_kiem' },
        { name: '4-4 BOSS: Long Kỵ Triệu Vân', lv: 102, boss: true, gold: 68000, exp: 560, enemies: ['thai_duong', 'trieu_van', 'thoi_gian', 'tho_san_dem', 'cam_ca'], heroDrop: 'trieu_van', equipDrop: 'eq_mu_phu_thuy' }
      ]
    },
    {
      id: 4, name: 'Khu 5: Đền Huyết Nguyệt', energy: 14, matDrop: 4,
      stages: [
        { name: '5-1 Cổng Trăng Đỏ',          lv: 110, gold: 62000,  exp: 550, enemies: ['thai_duong', 'phong_ba', 'anh_vu', 'nguyet_anh', 'cam_ca'], equipDrop: 'eq_vo_cuc' },
        { name: '5-2 Hoa Quả Sơn Lửa Thiêng', lv: 118, gold: 80000,  exp: 650, enemies: ['tho_ren_lua', 'ngo_khong', 'hoa_vuong', 'nu_hoang_gai', 'tinh_linh_gio'], equipDrop: 'eq_huyet_kiem' },
        { name: '5-3 BOSS: Tề Thiên Đại Thánh', lv: 125, boss: true, gold: 135000, exp: 850, enemies: ['thai_duong', 'ngo_khong', 'trieu_van', 'nguyet_anh', 'cam_ca'], heroDrop: 'ngo_khong', equipDrop: 'eq_huyet_kiem' }
      ]
    },
    {
      id: 5, name: 'Khu 6: Vực Thẳm Tận Thế', energy: 15, matDrop: 4,
      stages: [
        { name: '6-1 Điện Thờ Hư Không',      lv: 130, gold: 110000, exp: 780, enemies: ['nguoi_da', 'ngo_khong', 'sung_hai_tac', 'phap_su_co_ngu', 'cai_nguc'], equipDrop: 'eq_mu_phu_thuy' },
        { name: '6-2 Huyết Chiến Quỷ Vương',  lv: 135, gold: 140000, exp: 880, enemies: ['ky_si_rong', 'quy_kiem', 'quyen_vuong', 'huyet_vuong', 'thien_than'], equipDrop: 'eq_huyet_kiem' },
        { name: '6-3 BOSS: Quỷ Kiếm Hắc Ám',  lv: 138, boss: true, gold: 195000, exp: 1100, enemies: ['ngo_khong', 'quy_kiem', 'trieu_van', 'nguyet_anh', 'thien_than'], heroDrop: 'quy_kiem', equipDrop: 'eq_huyet_kiem' }
      ]
    },
    {
      id: 6, name: 'Khu 7: Đỉnh Chiến Thần Vô Song', energy: 16, matDrop: 4,
      stages: [
        { name: '7-1 Điện Sấm Cửu Thiên',     lv: 139, gold: 165000, exp: 980, enemies: ['ky_si_rong', 'quyen_vuong', 'dao_khach', 'than_sam', 'thien_than'], equipDrop: 'eq_vo_cuc' },
        { name: '7-2 Tuyết Cung Liên Hoa',    lv: 140, gold: 190000, exp: 1120, enemies: ['ho_ve_anh_sang', 'dieu_thuyen', 'xa_thu_vu_tru', 'phu_thuy_bang', 'cai_nguc'], equipDrop: 'eq_mu_phu_thuy' },
        { name: '7-3 BOSS: Chiến Thần Vô Song', lv: 140, boss: true, gold: 280000, exp: 1500, enemies: ['quyen_vuong', 'lu_bo', 'dieu_thuyen', 'than_sam', 'thien_than'], heroDrop: 'lu_bo', equipDrop: 'eq_huyet_kiem' }
      ]
    },
    {
      id: 7, name: 'Khu 8: Thánh Địa Tinh Hà & Song Kiếm', energy: 18, matDrop: 4,
      stages: [
        { name: '8-1 Lăng Mộ Hoàng Đế Cát',   lv: 140, gold: 230000, exp: 1350, enemies: ['khi_khong_lo', 'hoang_de_cat', 'vu_nu_kiem', 'nghe_si_tu_than', 'tinh_linh_gio'], equipDrop: 'eq_vo_cuc' },
        { name: '8-2 Đạo Trường Song Kiếm',   lv: 140, gold: 270000, exp: 1550, enemies: ['tho_ren_lua', 'song_kiem', 'phong_ba', 'bong_ma', 'phap_su_co_ngu'], equipDrop: 'eq_huyet_kiem' },
        { name: '8-3 ĐẠI BOSS: Long Vương Tinh Tú', lv: 140, boss: true, gold: 380000, exp: 2000, enemies: ['lu_bo', 'song_kiem', 'rong_than', 'dieu_thuyen', 'thien_than'], heroDrop: 'rong_than', equipDrop: 'eq_mu_phu_thuy' }
      ]
    }
  ],

  FRIENDS: [
    { id: 'f1', name: 'Ông Chủ Tí (Sài Gòn)', lv: 100, heroId: 'song_kiem',  rarity: 5, heroLv: 140, quote: 'Kiếm Ma Song Tuyệt 7★ song kiếm hợp bích chém bay cả bàn cờ nè!' },
    { id: 'f2', name: 'Anh Cả Đầu Mối HN',    lv: 99,  heroId: 'rong_than',  rarity: 5, heroLv: 140, quote: 'Long Vương Tinh Tú 7★ giáng Thiên Hà nổ toàn sân luôn anh em ơi!' },
    { id: 'f3', name: 'Cô Bảy Hàng Xóm',      lv: 96,  heroId: 'lu_bo',      rarity: 5, heroLv: 138, quote: 'Chiến Thần Vô Song mặc Hoàng Kim Long Đế gánh mọi kèo khó!' },
    { id: 'f4', name: 'Mèo Mướp Thách Đấu',   lv: 94,  heroId: 'dieu_thuyen',rarity: 5, heroLv: 135, quote: 'Tuyệt Sắc Băng Vũ gọi Bão Tuyết Liên Hoa đóng băng cả đội địch!' },
    { id: 'f5', name: 'Chú Tư Kỳ Kèo',        lv: 86,  heroId: 'ngo_khong',  rarity: 4, heroLv: 120, quote: 'Đại Thánh xoay gậy Như Ý miễn phí không tốn xu nào nha!' }
  ],

  ARENA_LADDER: [
    { name: 'Long Vương Tinh Hà',    trophies: 3850, lv: 100, power: 325000 },
    { name: 'Kiếm Ma Song Tuyệt',    trophies: 3420, lv: 100, power: 288000 },
    { name: 'Quỷ Vương Tối Thượng',  trophies: 3100, lv: 99,  power: 245000 },
    { name: 'Đại Thánh Hoa Quả Sơn', trophies: 2750, lv: 98,  power: 212000 },
    { name: 'Ông Chủ Tí VIP',        trophies: 2350, lv: 95,  power: 178000 },
    { name: 'Anh Cả Hà Nội',         trophies: 1950, lv: 88,  power: 142000 },
    { name: 'Long Kỵ Thường Sơn',    trophies: 1580, lv: 76,  power: 105000 },
    { name: 'Thợ Săn Bóng Đêm',      trophies: 1220, lv: 64,  power: 76000 },
    { name: 'Mèo Mướp Gaming',       trophies: 880,  lv: 50,  power: 49500 },
    { name: 'Cô Bảy Thiên Âm',       trophies: 560,  lv: 38,  power: 31000 },
    { name: 'Chú Tư Săn Sale',       trophies: 320,  lv: 25,  power: 16500 },
    { name: 'Tân Thủ Xào Mì',        trophies: 140,  lv: 14,  power: 7800 }
  ],

  GIFTCODES: {
    'ZELDA60':    { gems: 4000, gold: 1000000, hammers: 25, skinId: 'skin_phong_ba_cyber', heroes: [{ id: 'song_kiem', rar: 5 }, { id: 'rong_than', rar: 5 }, { id: 'hoang_de_cat', rar: 4 }, { id: 'nghe_si_tu_than', rar: 4 }], equipId: 'eq_giap_thien_than', msg: 'Đại Cập Nhật 60 Tướng: Nhận Kiếm Ma 7★, Long Vương 7★, Skin Phong Ba Siêu Phẩm, 25 Búa Rèn & 4.000 Ngọc!' },
    'ZELDA48':    { gems: 3000, gold: 600000,  hammers: 12, heroes: [{ id: 'lu_bo', rar: 5 }, { id: 'dieu_thuyen', rar: 5 }, { id: 'than_sam', rar: 4 }, { id: 'quyen_vuong', rar: 4 }], equipId: 'eq_mu_phu_thuy', msg: 'Nhận 4 Siêu Tướng (Chiến Thần Vô Song 7★, Tuyệt Sắc Băng Vũ 7★, Lôi Thần, Thần Quyền) + 3.000 Ngọc!' },
    'ANHUNG32':   { gems: 2500, gold: 500000,  hammers: 10, heroes: [{ id: 'ngo_khong', rar: 4 }, { id: 'quy_kiem', rar: 5 }, { id: 'trieu_van', rar: 4 }, { id: 'tho_san_dem', rar: 4 }], equipId: 'eq_huyet_kiem', msg: 'Nhận 4 Siêu Tướng (Tề Thiên, Quỷ Kiếm 7★, Triệu Vân, Thợ Săn Đêm) + Huyết Kiếm & 2.500 Ngọc!' },
    'ZELDAPHONE': { gems: 1500, gold: 250000,  hammers: 8,  heroId: 'phong_ba', rarity: 4, equipId: 'eq_vo_cuc', msg: 'Nhận 1.500 Ngọc Đỏ, Kiếm Khách Phong Ba 6★ & Vô Cực Đại Kiếm!' },
    'TANTHU999':  { gems: 999,  gold: 150000,  hammers: 5,  heroId: 'thoi_gian', rarity: 4, equipId: 'eq_truong_ts', mats: [5, 5, 3, 2, 1], msg: 'Nhận Cậu Bé Thời Gian 6★, Trượng Trường Sinh & Bộ Đá Tiến Hóa!' },
    'QUATDE888':  { gems: 888,  gold: 200000,  hammers: 5,  heroId: 'phao_thu', rarity: 3, equipId: 'eq_song_kiem', msg: 'Nhận Pháo Thủ Tên Lửa 5★, 200.000 Vàng & Song Kiếm Tai Ương!' }
  }
};
