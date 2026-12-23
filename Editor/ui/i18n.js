// SPDX-License-Identifier: GPL-3.0-or-later
const languages={es:"Español",en:"English",zh:"简体中文",hi:"हिन्दी",ar:"العربية",fr:"Français"};
let lang='en';
const strings=`layers|Capas|Layers|图层|परतें|الطبقات|Calques
themes|Temas|Themes|主题|थीम|السمات|Thèmes
settings|Ajustes|Settings|设置|सेटिंग|الإعدادات|Réglages
add|Añadir|Add|添加|जोड़ें|إضافة|Ajouter
save|Guardar tema|Save theme|保存主题|थीम सहेजें|حفظ السمة|Enregistrer
active|En vivo|Live|实时|लाइव|مباشر|En direct
waiting|Conectando|Connecting|连接中|कनेक्ट हो रहा है|جارٍ الاتصال|Connexion
offline|Sin conexión|Offline|未连接|ऑफ़लाइन|غير متصل|Hors ligne
editor|Editor|Editor|编辑器|संपादक|المحرر|Éditeur
num|Valor|Value|数值|मान|القيمة|Valeur
ring|Anillo|Ring|圆环|वृत्त|حلقة|Anneau
bar|Barra|Bar|进度条|पट्टी|شريط|Barre
label|Texto|Text|文本|टेक्स्ट|نص|Texte
sensor|Sensor|Sensor|传感器|सेंसर|المستشعر|Capteur
cpu|Uso de CPU|CPU load|CPU 使用率|CPU उपयोग|استخدام CPU|Charge CPU
gpu|Uso de GPU|GPU load|GPU 使用率|GPU उपयोग|استخدام GPU|Charge GPU
ram|Uso de RAM|RAM usage|内存使用率|RAM उपयोग|استخدام RAM|Utilisation RAM
ct|Temperatura CPU|CPU temperature|CPU 温度|CPU तापमान|حرارة CPU|Température CPU
gt|Temperatura GPU|GPU temperature|GPU 温度|GPU तापमान|حرارة GPU|Température GPU
mhz|Frecuencia CPU|CPU clock|CPU 频率|CPU आवृत्ति|تردد CPU|Fréquence CPU
vram|Memoria gráfica|Video memory|显存|वीडियो मेमोरी|ذاكرة الفيديو|Mémoire vidéo
volume|Volumen|Volume|音量|वॉल्यूम|مستوى الصوت|Volume
dt|Temperatura SSD|SSD temperature|固态硬盘温度|SSD तापमान|حرارة SSD|Température SSD
disk|Uso del disco C|Drive C usage|C 盘使用率|डिस्क C उपयोग|استخدام القرص C|Utilisation du disque C
up|Subida|Upload|上传速度|अपलोड|الرفع|Envoi
down|Bajada|Download|下载速度|डाउनलोड|التنزيل|Réception
time|Hora|Time|时间|समय|الوقت|Heure
date|Fecha|Date|日期|तारीख|التاريخ|Date
transform|Posición y tamaño|Position and size|位置和大小|स्थिति और आकार|الموضع والحجم|Position et taille
width|Ancho|Width|宽度|चौड़ाई|العرض|Largeur
height|Alto|Height|高度|ऊँचाई|الارتفاع|Hauteur
style|Apariencia|Appearance|外观|रूप|المظهر|Apparence
color|Color|Color|颜色|रंग|اللون|Couleur
track|Pista|Track|轨道|ट्रैक|المسار|Piste
thickness|Grosor|Thickness|粗细|मोटाई|السُمك|Épaisseur
angle|Ángulo inicial|Start angle|起始角度|प्रारंभ कोण|زاوية البداية|Angle initial
gradient|Degradado|Gradient|渐变|ग्रेडिएंट|تدرج|Dégradé
font|Fuente|Font|字体|फ़ॉन्ट|الخط|Police
align|Alineación|Alignment|对齐|संरेखण|المحاذاة|Alignement
left|Izquierda|Left|左|बायाँ|يسار|Gauche
center|Centro|Center|居中|मध्य|وسط|Centre
right|Derecha|Right|右|दायाँ|يمين|Droite
duplicate|Duplicar|Duplicate|复制|प्रतिलिपि|تكرار|Dupliquer
remove|Eliminar|Delete|删除|हटाएँ|حذف|Supprimer
hide|Ocultar|Hide|隐藏|छिपाएँ|إخفاء|Masquer
show|Mostrar|Show|显示|दिखाएँ|إظهار|Afficher
undo|Deshacer|Undo|撤销|पूर्ववत करें|تراجع|Annuler
redo|Rehacer|Redo|重做|फिर करें|إعادة|Rétablir
grid|Cuadrícula|Grid|网格|ग्रिड|شبكة|Grille
fit|Ajustar|Fit|适应|फ़िट|ملاءمة|Ajuster
back|Fondo|Background|背景|पृष्ठभूमि|الخلفية|Fond
picture|Cargar imagen|Load image|导入图片|चित्र चुनें|تحميل صورة|Charger une image
solid|Color liso|Solid color|纯色|एक रंग|لون موحد|Couleur unie
screen|Pantalla|Display|屏幕|स्क्रीन|الشاشة|Écran
brightness|Brillo|Brightness|亮度|चमक|السطوع|Luminosité
flip|Girar 180°|Rotate 180°|旋转 180°|180° घुमाएँ|تدوير 180°|Rotation à 180°
start|Iniciar monitor con Windows|Start monitor with Windows|随 Windows 启动监视器|Windows के साथ मॉनिटर चलाएँ|تشغيل المراقب مع Windows|Lancer le moniteur avec Windows
language|Idioma|Language|语言|भाषा|اللغة|Langue
device|Dispositivo|Device|设备|डिवाइस|الجهاز|Appareil
templates|Plantillas|Templates|模板|टेम्पलेट|القوالب|Modèles
mine|Mis temas|My themes|我的主题|मेरी थीम|سماتي|Mes thèmes
blank|Lienzo vacío|Blank canvas|空白画布|खाली कैनवास|لوحة فارغة|Toile vierge
name|Nombre del tema|Theme name|主题名称|थीम का नाम|اسم السمة|Nom du thème
cancel|Cancelar|Cancel|取消|रद्द करें|إلغاء|Annuler
done|Guardado|Saved|已保存|सहेजा गया|تم الحفظ|Enregistré
sync|Actualizando…|Updating…|更新中…|अपडेट हो रहा है…|جارٍ التحديث…|Mise à jour…
error|No se pudo guardar. Revisa el espacio en D.|Could not save. Check free space on D.|无法保存，请检查 D 盘空间。|सहेजा नहीं गया। D में जगह देखें।|تعذّر الحفظ. تحقق من مساحة D.|Échec de l’enregistrement. Vérifiez le disque D.
new|Nueva capa|New layer|新建图层|नई परत|طبقة جديدة|Nouveau calque
empty|Guarda un tema para verlo aquí.|Save a theme to see it here.|保存的主题将显示在此处。|सहेजी गई थीम यहाँ दिखेंगी।|تظهر السمات المحفوظة هنا.|Vos thèmes enregistrés apparaîtront ici.
note|Los cambios se aplican al monitor. Guarda una copia para reutilizarla.|Changes apply to the monitor. Save a copy to reuse it.|更改会同步到屏幕。可保存副本以备后用。|बदलाव मॉनिटर पर दिखेंगे। फिर उपयोग के लिए कॉपी सहेजें।|تُطبّق التغييرات على الشاشة. احفظ نسخة لاستخدامها لاحقًا.|Les modifications sont appliquées à l’écran. Enregistrez une copie pour la réutiliser.
drag|Arrastra para mover · Flechas para ajustar|Drag to move · Use arrows to nudge|拖动以移动 · 方向键微调|खींचकर ले जाएँ · तीर से समायोजित करें|اسحب للتحريك · استخدم الأسهم للضبط|Glissez pour déplacer · Flèches pour ajuster
run|Iniciar monitor|Start monitor|启动监视器|मॉनिटर शुरू करें|تشغيل المراقب|Démarrer le moniteur
missing|Abre MSI Afterburner para leer CPU y GPU.|Open MSI Afterburner for CPU and GPU sensors.|请打开 MSI Afterburner 读取 CPU 和 GPU 数据。|CPU और GPU के लिए MSI Afterburner खोलें।|افتح MSI Afterburner لقراءة CPU وGPU.|Ouvrez MSI Afterburner pour les mesures CPU et GPU.
off|Revisa el USB y cierra UsbMonitor. Reconexión automática.|Check USB and close UsbMonitor. Retrying automatically.|请检查 USB 并关闭 UsbMonitor。将自动重连。|USB देखें और UsbMonitor बंद करें। अपने आप फिर जुड़ेगा।|تحقق من USB وأغلق UsbMonitor. ستتم إعادة الاتصال تلقائيًا.|Vérifiez le câble USB et fermez UsbMonitor. Reconnexion automatique.
limit|Límite de 64 capas|64 layer limit|最多 64 个图层|अधिकतम 64 परतें|الحد 64 طبقة|64 calques maximum
close|Cerrar|Close|关闭|बंद करें|إغلاق|Fermer
segments|Segmentos|Segments|分段|खंड|المقاطع|Segments
reset|Restaurar Orbit|Restore Orbit|恢复 Orbit|Orbit बहाल करें|استعادة Orbit|Restaurer Orbit
badimage|Elige una imagen PNG, JPEG o WebP válida.|Choose a valid PNG, JPEG or WebP image.|请选择有效的 PNG、JPEG 或 WebP 图片。|एक मान्य PNG, JPEG या WebP चित्र चुनें।|اختر صورة PNG أو JPEG أو WebP صالحة.|Choisissez une image PNG, JPEG ou WebP valide.
overwrite|Se actualizará el tema con ese nombre.|The theme with this name will be updated.|将更新同名主题。|इसी नाम की थीम अपडेट होगी।|سيتم تحديث السمة بهذا الاسم.|Le thème du même nom sera mis à jour.
linked|Mover el valor con el anillo|Move value with ring|随圆环移动数值|वृत्त के साथ मान खिसकाएँ|تحريك القيمة مع الحلقة|Lier la valeur à l’anneau
zoomin|Acercar|Zoom in|放大|ज़ूम इन|تكبير|Agrandir
minus|Alejar|Zoom out|缩小|ज़ूम आउट|تصغير|Réduire
clipped|Amplía el ancho para ver el valor completo.|Increase width to show the entire value.|请增大宽度以显示完整数值。|पूरा मान दिखाने के लिए चौड़ाई बढ़ाएँ।|زد العرض لعرض القيمة كاملة.|Augmentez la largeur pour afficher toute la valeur.
`.trim().split('\n').map(r=>r.split('|'));
const dict=Object.fromEntries(strings.map(([k,...v])=>[k,v]));
const tr=k=>dict[k]?.[Object.keys(languages).indexOf(lang)]||k;
const sensors=['cpu','gpu','ram','ct','gt','mhz','vram','volume','dt','disk','up','down','time','date'];
