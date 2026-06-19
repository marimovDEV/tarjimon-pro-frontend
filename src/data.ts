import { SignGesture, GestureHistoryItem } from './types';

export const GESTURE_LIBRARY: SignGesture[] = [
  {
    id: 'hello',
    title: 'Salom',
    category: 'basics',
    isVerified: true,
    imagePlaceholder: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBfZvSIkOJDYiB0ALVQATrygWK3CFdzFNuq5k8PC4IJnXyKLrlNwKFAXudYBXTynfXopTa6gwnoup0JTn8fDN8Rd2lgJJ0mplipGHLfHS_lGUod-eopWSRHo6zev9WFhxiaNCcSwpXETM3EMuYDX6JiZuRFXnADuZilRH-pyecLwKjNnkPR9f90cBvSd8B5NgDTonhZ2f3Y6AvxqeYkGCcISCdIzgT4x3lwlBcClbTgND6fP03Sx8nNfkHEfAt9hccGoZfSToxpMQxR',
    description: 'Standart xushmuomalalik salomi. Qoʻlingizning barmoqlarini birlashtirib, peshonangizga yaqinlashtirasiz va keyin tashqariga va pastga tomon sekin harakatlantirasiz.',
    level: 'Beginner'
  },
  {
    id: 'thank_you',
    title: 'Rahmat',
    category: 'basics',
    isVerified: true,
    imagePlaceholder: 'https://lh3.googleusercontent.com/aida-public/AB6AXuglRShv50AXoVKY9dV3Y938aMQEtMLXrij1gvIXNBDt8MQc2F63tbi4GKd0oktRt-VbUojUinRGOYsoZJ_8i0a7vRX6_hs1wkotyvkL5btbAPUl8fhlSkMc9IrlnXgkAwIoeoe9wbN0GC6GXRls-9qtlBc7DDZ1oszv8-3EQTwCR4zUHTlex7rA8zE_Lhtio2oPM3aTcC8MoIzDNfAoCBjamAVcq0qPsARPAlrYvYbVMO6J_IQ-Azo3GPzBbst7YWUmAm61OiHlYUm',
    description: 'Minnatdorchilik bildirish imo-ishorasi. Barmoq uchlarini labingizga yoki iyakka tegizasiz, soʻngra qoʻlingizni kaftingiz tepaga qaragan holda oldinga va pastga harakatlantirasiz.',
    level: 'Beginner'
  },
  {
    id: 'doctor',
    title: 'Shifokor',
    category: 'healthcare',
    isVerified: true,
    isEssential: true,
    imagePlaceholder: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCB3jFlfhrINOh8PkilTXm5AB8f7ncxIGjgaoFQbNwMJi30blmqUwGYdmT1KdlC9HxViS30r4nuxfnzAgYldqSEPVmWoTg9V4IwK3vP1nWEEr5A4WigTAL4E3tex-tjFt0MUq93fpYUG_eEhKJVZV5gjPeLJOaA3VX2VRc3pmE0KrJx8zH92d9Tpo1yp4sWZZPNAUHSTi5c8qf6jMOjzml24VnNsp8xw7a3sRVxuJM49RJC3aODs8M38vSapM85V8AixSW3DV8MWeer',
    description: 'Kasbiy nomlash. Qoʻlingizning barmoq uchlarini ikkinchi bilagingizning ichki tomoniga ikki marta urib pulsingizni tekshirish harakatini qilasiz.',
    level: 'Intermediate'
  },
  {
    id: 'help',
    title: 'Yordam',
    category: 'emergency',
    isVerified: false,
    isEssential: true,
    imagePlaceholder: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB3WRjY_UEQipPuc-IpTl9A7uylkTc_nKetB1EtXU1pLDZjtdSIqF6LiVibTw6JiHcjFoIvDT62ADH60jBchWFUYIkbkgBFMjZJQIz0zo7DM0LzTRKiOo2Xkpr5xd6JWGNSn38pUvWr01dDU-Z8q0y3zFXmHPPRsd2H0kgybfHGlf_w43utASpNyDVnhlzt7qzHWGQxlNBbgEi1Dizo1g0eCrj4TucI1kvAN-DVo0o7MOGx7slCuNkCFhCkgZVboDbrAX_5L4LE7QA2',
    description: 'Koʻmak soʻrash belgisi. Bir qoʻl barmogʻini tepaga qilib musht tugib, uni ikkinchi ochiq kaft ustiga qoʻyasiz soʻngra birga tepaga koʻtarasiz.',
    level: 'Beginner'
  },
  {
    id: 'friend',
    title: 'Doʻst',
    category: 'daily',
    isVerified: false,
    imagePlaceholder: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCtMcLiCIcPeTbSgzOMDR1kYLSB3akSpYek7yf5P36J052zZgh-3VGsDkOxIBFTd_a3CsU41oijRrz4Xul5PnnWoNZ8yUsCKShQfVy37yzLAYr-GvRw6j5__HBJ9zEEB_R9LwgSTilMjzBeCruDtcTxxGxq1tq2tZzpJqkyFr6ucL_1Vjwme83gV5AfGE6XSzYUQMC-rINK1oAO8lRvX5PRUqv1ndCJ6buOGPcIO88yX5uqtqJBQbzz2DdunBSsoDEGYd6vrqRUoFse',
    description: 'Doʻstlik belgisi. Oʻng qoʻl koʻrsatkich barmogʻini chap qoʻl koʻrsatkich barmogʻiga ilasiz, keyin teskarisini qilasiz.',
    level: 'Beginner'
  },
  {
    id: 'family',
    title: 'Oila',
    category: 'daily',
    isVerified: false,
    imagePlaceholder: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB1xdONquePjddCoR40b0rz8VieAwpq0Fpc3e59LxS8ggxPyD6cJoohqD3ph3v28auripWT1kNFsNqim3Dyo6YgkjjN_gIW4vEuDDgNfgQvT6wlq9O782Ag3c5EgP6ln1Q0bJXzmjpGBW8NnSFRi4Y_cfjMh9oWEOfyvnw9zrcOJSs0Hj4OFun1EbNQTHbzt3OwINbCop2_uSbYxa8G9Rrof2inmWpDLh2TaAan6WyCSARZDWoHtjst2WRgZ1P-FRVbTyyQ85otAwOP',
    description: 'Yaqinlar belgisi. Ikkala qoʻl bosh va koʻrsatkich barmoqlarini birlashtirib "F" shaklini hosil qilasiz, soʻngra doira hosil qilib ularni kichik barmoqlar bilan birlashtirasiz.',
    level: 'Intermediate'
  },
  {
    id: 'emergency',
    title: 'Xavf',
    category: 'emergency',
    isVerified: true,
    isEssential: true,
    imagePlaceholder: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAQ6I6U1JtUi_gh0KL7TFVzJiXYZsKBX9gmdnkI70sKR_aqgPgSxLgwyp1K6Wqxqo6fBy4bcQsLOVLqfxoN8MmA-WqugZC25RSCr2gZZo9eSQ_NO4tGQ46jiJZQW-DYSf3k0Wjr83TRUCTnTq76jNYT9RtiBJ8yfbfOMWce0KiOpq6gsz-0Jp2Ergst_z2yTVrcodT7CA9Tdy4JDsZzYU5vgUyof5Kn1aV5-t89eh54c_b_e3byTmbggX0SLGLIM9C_BMcQvSofTQRL',
    description: 'Tezkor xavfli holat belgisi. Qoʻlingiz bilan "E" harfini yasab, koʻkrak balandligida tezlikda oldinga-orqaga silkitasiz.',
    level: 'Advanced'
  },
  {
    id: 'medicine',
    title: 'Dori',
    category: 'healthcare',
    isVerified: true,
    imagePlaceholder: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDljuQLNNtTaUbGECqjS7l3ZC_SS9T4QLErUG2vHg8Afq03ATW7nwO-WshRoMcL1JLWefFTTFaEobodsO7ffnYuEyu_pi5sbF0bVdLzTSjKiUEPXrwIaSXIBeRRRTcUN_L8Zp_fBXVDbMpdf1KMRidbxNbGAvH9T0klNvjUhxzxuaWhQeLyWem2xPQtDRxCkju_89GtokqH1bchfxqdMgnEdbUE--JJtOPfhgroSsHE5s-GVY3-xCYhfCe755f8EgQwpFtQB1nw_5RM',
    description: 'Dori-darmon yoki tabletka belgisi. Oʻng qoʻl oʻrta barmogʻini chap ochiq kaft yuzasiga tekkizib, bir necha marta aylantirasiz.',
    level: 'Intermediate'
  }
];

export const INITIAL_HISTORY: GestureHistoryItem[] = [
  {
    id: 'h1',
    gestureName: 'Salom',
    confidence: 0.98,
    detectedAt: 'Just now',
    category: 'basics',
    timestamp: new Date().toISOString()
  },
  {
    id: 'h2',
    gestureName: 'Yordam',
    confidence: 0.94,
    detectedAt: 'Just now',
    category: 'emergency',
    timestamp: new Date().toISOString()
  },
  {
    id: 'h3',
    gestureName: 'Doktor',
    confidence: 0.96,
    detectedAt: 'Yaqinda',
    category: 'basics',
    timestamp: new Date().toISOString()
  }
];
