// g: m = ganar músculo, k = mantener, b = bajar grasa. Valores aproximados por ración.
const RECETAS = [
["Avena proteica con plátano","mk",520,32,68,13,"60 g avena, 250 ml leche semidesnatada, 20 g proteína en polvo, 1 plátano","Cuece la avena con la leche 3 min, añade la proteína fuera del fuego y el plátano."],
["Yogur griego con frutos rojos","bk",230,21,20,7,"200 g yogur griego 2 %, 100 g frutos rojos, 15 g nueces","Mezcla y listo."],
["Tostada de huevo y aguacate","km",430,20,35,23,"2 rebanadas pan integral, 2 huevos, 50 g aguacate","Tuesta, aplasta el aguacate y añade los huevos a la plancha."],
["Tortilla de claras y espinacas","b",260,31,8,11,"200 g claras, 1 huevo, 100 g espinacas, 5 ml aceite, tomate","Saltea las espinacas y cuaja el huevo con las claras."],
["Bowl de pollo y arroz","m",680,50,80,16,"160 g pechuga, 90 g arroz (seco), 150 g brócoli, 10 ml aceite","Cuece el arroz, haz el pollo a la plancha y el brócoli al vapor."],
["Ensalada de atún y garbanzos","bk",390,33,34,13,"1 lata atún al natural (2 si son pequeñas), 150 g garbanzos cocidos, tomate, pepino, cebolla, 10 ml aceite","Mezcla todo y aliña con limón."],
["Salmón con boniato","mk",610,38,45,30,"150 g salmón, 200 g boniato, 150 g judías verdes, 5 ml aceite","Hornea el boniato 30 min y el salmón los últimos 12."],
["Merluza con verduras al horno","b",330,34,22,11,"200 g merluza, calabacín, pimiento, cebolla, 100 g patata, 8 ml aceite","Hornea las verduras 20 min, añade la merluza 12 min más."],
["Pasta con ternera magra","m",720,45,85,21,"100 g pasta (seca), 150 g ternera picada 5 %, 150 g tomate triturado, 10 ml aceite","Dora la carne, añade el tomate y mezcla con la pasta."],
["Lentejas estofadas","kbm",420,25,55,9,"80 g lentejas secas, zanahoria, pimiento, cebolla, 8 ml aceite","Cuece todo junto unos 35 min."],
["Wok de tofu y verduras","kb",380,24,30,18,"180 g tofu firme, verduras variadas, 40 g arroz (seco), salsa de soja, 5 ml aceite","Dora el tofu, saltea las verduras y sirve con arroz."],
["Wrap de pavo y hummus","kb",370,28,38,11,"1 tortilla integral, 100 g pavo, 40 g hummus, lechuga, tomate","Rellena y enrolla."],
["Batido hipercalórico casero","m",650,40,80,19,"300 ml leche, 30 g proteína, 50 g avena, 1 plátano, 15 g crema de cacahuete","Tritura todo."],
["Queso fresco batido con manzana","b",190,20,24,1,"250 g queso fresco batido 0 %, 1 manzana, canela","Trocea la manzana y mezcla."]
];
