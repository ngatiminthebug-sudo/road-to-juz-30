// Quran reference data: surah ayah counts and juz start positions (Hafs mushaf).
export const SURAHS = [
["Al-Fatihah",7],["Al-Baqarah",286],["Ali 'Imran",200],["An-Nisa",176],["Al-Ma'idah",120],["Al-An'am",165],["Al-A'raf",206],["Al-Anfal",75],["At-Tawbah",129],["Yunus",109],["Hud",123],["Yusuf",111],["Ar-Ra'd",43],["Ibrahim",52],["Al-Hijr",99],["An-Nahl",128],["Al-Isra",111],["Al-Kahf",110],["Maryam",98],["Ta-Ha",135],["Al-Anbiya",112],["Al-Hajj",78],["Al-Mu'minun",118],["An-Nur",64],["Al-Furqan",77],["Ash-Shu'ara",227],["An-Naml",93],["Al-Qasas",88],["Al-'Ankabut",69],["Ar-Rum",60],["Luqman",34],["As-Sajdah",30],["Al-Ahzab",73],["Saba",54],["Fatir",45],["Ya-Sin",83],["As-Saffat",182],["Sad",88],["Az-Zumar",75],["Ghafir",85],["Fussilat",54],["Ash-Shura",53],["Az-Zukhruf",89],["Ad-Dukhan",59],["Al-Jathiyah",37],["Al-Ahqaf",35],["Muhammad",38],["Al-Fath",29],["Al-Hujurat",18],["Qaf",45],["Adh-Dhariyat",60],["At-Tur",49],["An-Najm",62],["Al-Qamar",55],["Ar-Rahman",78],["Al-Waqi'ah",96],["Al-Hadid",29],["Al-Mujadilah",22],["Al-Hashr",24],["Al-Mumtahanah",13],["As-Saff",14],["Al-Jumu'ah",11],["Al-Munafiqun",11],["At-Taghabun",18],["At-Talaq",12],["At-Tahrim",12],["Al-Mulk",30],["Al-Qalam",52],["Al-Haqqah",52],["Al-Ma'arij",44],["Nuh",28],["Al-Jinn",28],["Al-Muzzammil",20],["Al-Muddaththir",56],["Al-Qiyamah",40],["Al-Insan",31],["Al-Mursalat",50],["An-Naba",40],["An-Nazi'at",46],["Abasa",42],["At-Takwir",29],["Al-Infitar",19],["Al-Mutaffifin",36],["Al-Inshiqaq",25],["Al-Buruj",22],["At-Tariq",17],["Al-A'la",19],["Al-Ghashiyah",26],["Al-Fajr",30],["Al-Balad",20],["Ash-Shams",15],["Al-Layl",21],["Ad-Duha",11],["Ash-Sharh",8],["At-Tin",8],["Al-'Alaq",19],["Al-Qadr",5],["Al-Bayyinah",8],["Az-Zalzalah",8],["Al-'Adiyat",11],["Al-Qari'ah",11],["At-Takathur",8],["Al-'Asr",3],["Al-Humazah",9],["Al-Fil",5],["Quraysh",4],["Al-Ma'un",7],["Al-Kawthar",3],["Al-Kafirun",6],["An-Nasr",3],["Al-Masad",5],["Al-Ikhlas",4],["Al-Falaq",5],["An-Nas",6]
].map(([name,ayahs],i)=>({number:i+1,name,ayahs}));
// Awal Juz mengikuti Tabel 2 Mushaf Standar Indonesia (MSI),
// Pedoman Pentashihan Mushaf Al-Qur'an, LPMQ Kemenag (2019), hlm. 3–5.
// Berbeda dari Mushaf Madinah pada Juz 4, 7, 11, 14, 20, 21, dan 23.
export const JUZ_STARTS = [
[1,1],[2,142],[2,253],[3,92],[4,24],[4,148],[5,83],[6,111],[7,88],[8,41],
[9,94],[11,6],[12,53],[13,1],[17,1],[18,75],[21,1],[23,1],[25,21],[27,60],
[29,45],[33,31],[36,22],[39,32],[41,47],[46,1],[51,31],[58,1],[67,1],[78,1]
].map(([surah,ayah],i)=>({juz:i+1,surah,ayah}));
const position=(s,a)=>SURAHS.slice(0,s-1).reduce((n,x)=>n+x.ayahs,0)+a;
export const JUZ_RANGES=JUZ_STARTS.map((x,i)=>({juz:x.juz,start:position(x.surah,x.ayah),end:i<29?position(JUZ_STARTS[i+1].surah,JUZ_STARTS[i+1].ayah)-1:SURAHS.reduce((n,x)=>n+x.ayahs,0)}));
export function juzsForSurah(surahNo){
 const base=SURAHS.slice(0,surahNo-1).reduce((n,x)=>n+x.ayahs,0)+1;
 const end=base+SURAHS[surahNo-1].ayahs-1;
 return JUZ_RANGES.filter(j=>j.start<=end&&j.end>=base);
}
export function ayahBounds(surahNo,juzNo){
 const base=SURAHS.slice(0,surahNo-1).reduce((n,x)=>n+x.ayahs,0)+1;
 const end=base+SURAHS[surahNo-1].ayahs-1;
 if(!juzNo)return {start:1,end:SURAHS[surahNo-1].ayahs};
 const j=JUZ_RANGES.find(x=>x.juz===Number(juzNo));
 if(!j)return {start:1,end:SURAHS[surahNo-1].ayahs};
 const lo=Math.max(base,j.start)-base+1,hi=Math.min(end,j.end)-base+1;
 return {start:lo,end:hi};
}

/** Return the Juz containing an entire ayah range, or null if it crosses a Juz boundary. */
export function juzForRange(surahNo,start,end){
 const base=SURAHS.slice(0,surahNo-1).reduce((n,x)=>n+x.ayahs,0);
 const first=base+Number(start),last=base+Number(end);
 const match=JUZ_RANGES.find(j=>j.start<=first&&j.end>=last);
 return match?.juz ?? null;
}
