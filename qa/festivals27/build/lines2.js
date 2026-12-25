  if (theme === 'merdeka') {
    const now = malaysia(), today = now.getUTCMonth() === 7 && now.getUTCDate() === 31;
    return [[pick('国庆日快乐', 'Happy National Day', 'Selamat Hari Merdeka'), today ? pick('今天，马来西亚生日快乐', 'Happy birthday today, Malaysia', 'Selamat ulang tahun, Malaysia') : pick('8 月 31 日，一起庆祝', 'Celebrating together on 31 August', 'Jom raikan bersama pada 31 Ogos')],
      [pick('同心前行', 'Moving Forward Together', 'Maju Bersama'), pick('不同的我们，同一个家', 'Many of us, one home', 'Berbeza-beza, satu rumah')], [pick('光耀家园', 'Light Up Our Home', 'Terangi Negara Kita'), pick('让每个屋顶都发光', 'Let every roof shine', 'Biar setiap bumbung bersinar')]];
  }
  if (theme === 'midautumn') return [[pick('中秋快乐', 'Happy Mid-Autumn', 'Selamat Pesta Tanglung'), pick('月圆，人团圆', 'A full moon, a warm reunion', 'Bulan penuh, keluarga bersama')],
    [pick('千里共明月', 'One Moon for All', 'Satu Bulan untuk Semua'), pick('再远，也看着同一个月亮', 'However far, we share the same moon', 'Walau jauh, bulan kita sama')], [pick('花好月圆', 'All Things Lovely', 'Semuanya Indah'), pick('愿你和家人平安相聚', 'Peace and time with your family', 'Semoga anda sekeluarga sejahtera')]];
