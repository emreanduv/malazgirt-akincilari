// Malazgirt Akıncıları: uç boyundan haberler (G109; çekirdek bildirim-ortak.js)
BildirimOrtak.kur({
  urun: 'malazgirt',
  dil: () => (window.DIL && DIL.lang) || 'tr',
  mesajlar: {
    tr: [
      ['Uç boyundan haber var', 'Van Gölü kıyısında öncü kollar iz sürüyor. Akıncılar atlarını eyerledi, buyruk bekliyor.'],
      ['Ordugâhta ateşler yandı', 'Kemankeşler yeni yaylarını gerdi. Sıradaki sefer için ordu hazır.'],
      ['Gözcüden haber', 'Dağ geçidinde düşman öncüsü görüldü. Kapıları doğru seçen geçer.'],
      ['Kervan yola çıktı', 'Ganimet kervanı Erciş yolunda. Yetişirsen akçe senin.'],
      ['Tolga ustası seslendi', 'Demirci yeni zırhları dövdü. Ordugâhta geliştirme seni bekliyor.'],
      ['Sabah yeli esiyor', 'Ağustos sıcağı başlamadan sefere çıkmak gerek. Akıncılar sabırsız.'],
      ['Sınır kalesinde nöbet', 'Kale bedeninden davul sesi geliyor. Düşman yeni bir kol çıkardı.']
    ],
    en: [
      ['News from the frontier', 'Scouts are tracking along the shore of Lake Van. The raiders have saddled up and await orders.'],
      ['Fires lit in the camp', 'The archers have strung their new bows. The army is ready for the next campaign.'],
      ['Word from the lookout', 'An enemy vanguard was sighted at the mountain pass. Pick the right gates to get through.'],
      ['A caravan is on the road', 'The spoils caravan is on the Erciş road. Catch it and the coins are yours.'],
      ['The smith is calling', 'New armour has been forged. Upgrades are waiting in the camp.'],
      ['The morning wind is up', 'Best to ride out before the August heat. The raiders are restless.'],
      ['Watch on the border fort', 'Drums sound from the fort walls. The enemy has sent out a new column.']
    ]
  },
  ayarSatiri: '#setShare',
  kayitAnahtari: /^malazgirt-akincilari-v1$/,
  renk: { zemin: '#1d1610', yazi: '#f3e6c8', vurgu: '#d9a441' }
});
if (window.Vitrin) /* Vitrin (P06): Diğer oyunlarımız */ Vitrin.kur({ urun: 'malazgirt', dil: () => (window.DIL && DIL.lang) || 'tr', menuDugmesi: '#bShare', ayarSatiri: '#setShare', renk: { zemin: '#1d1610', yazi: '#f3e6c8', vurgu: '#d9a441' } });
