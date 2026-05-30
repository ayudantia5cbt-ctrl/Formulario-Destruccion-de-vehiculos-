const GOOGLE_SCRIPT_URL =
'https://script.google.com/macros/s/AKfycbyvOzbrWjq8GgYKAoMuVZvu9EVvh68yJV8IGtWWZ8oxD1T-5PJqqbdXiu-zu6409D2L/exec';

/* =========================
   CORRELATIVO PERSISTENTE
========================= */

let correlativo =
localStorage.getItem('correlativoBomberos');

if(!correlativo){

correlativo = 1;

localStorage.setItem(
'correlativoBomberos',
correlativo
);

}

document.getElementById(
'numeroFormulario'
).innerText =
String(correlativo).padStart(5,'0');

/* =========================
   GUARDAR GOOGLE SHEETS
========================= */

async function guardarFormulario(){

const datos = {

numeroFormulario:
document.getElementById('numeroFormulario').innerText,

fecha:
document.getElementById('fecha').value,

compania:
document.getElementById('compania').value,

marca:
document.getElementById('marca').value,

modelo:
document.getElementById('modelo').value,

anio:
document.getElementById('anio').value,

color:
document.getElementById('color').value,

ppu:
document.getElementById('ppu').value,

ruc:
document.getElementById('ruc').value,

rue:
document.getElementById('rue').value,

observaciones:
document.getElementById('observaciones').value,

nombreResponsable:
document.getElementById('nombreResponsable').value,

cargoResponsable:
document.getElementById('cargoResponsable').value,

nombreAutoriza:
document.getElementById('nombreAutoriza').value,

cargoAutoriza:
document.getElementById('cargoAutoriza').value

};

try {

await fetch(
GOOGLE_SCRIPT_URL,
{
method:'POST',
mode:'no-cors',
headers:{
'Content-Type':'application/json'
},
body: JSON.stringify(datos)
}
);

alert(
'Formulario enviado correctamente 🚒'
);

/* NUEVO CORRELATIVO */

correlativo++;

localStorage.setItem(
'correlativoBomberos',
correlativo
);

document.getElementById(
'numeroFormulario'
).innerText =
String(correlativo).padStart(5,'0');

}catch(error){

console.error(error);

alert(
'Error al enviar a Google'
);

}

}

/* =========================
   PREVIEW IMÁGENES
========================= */

function previewImage(event,index){

const file =
event.target.files[0];

if(file){

const reader =
new FileReader();

reader.onload = function(e){

const preview =
document.getElementById(
'preview' + index
);

preview.src =
e.target.result;

preview.style.display =
'block';

document.getElementById(
'text' + index
).style.display =
'none';

};

reader.readAsDataURL(file);

}

}

/* =========================
   EXPORTAR PDF PREMIUM
========================= */

async function exportarPDF(){

try {

const { jsPDF } =
window.jspdf;

const pdf =
new jsPDF(
'p',
'mm',
'a4'
);

/* FONDO */

pdf.setFillColor(248,249,250);

pdf.rect(
0,
0,
210,
297,
'F'
);

/* LOGO */

try {

const logo =
new Image();

logo.src =
'logo_bomberos_temuco.png';

await new Promise(resolve => {

logo.onload = resolve;

});

pdf.addImage(
logo,
'PNG',
15,
10,
25,
25
);

}catch(e){

console.log(
'Logo no cargado'
);

}

/* TITULOS */

pdf.setFont(
'helvetica',
'bold'
);

pdf.setTextColor(
180,
0,
0
);

pdf.setFontSize(20);

pdf.text(
'CUERPO DE BOMBEROS DE TEMUCO',
50,
20
);

pdf.setFontSize(14);

pdf.text(
'FORMULARIO DESTRUCCIÓN VEHÍCULOS',
50,
30
);

/* CORRELATIVO */

pdf.setFillColor(
220,
0,
0
);

pdf.roundedRect(
150,
12,
45,
18,
3,
3,
'F'
);

pdf.setTextColor(
255,
255,
255
);

pdf.setFontSize(11);

pdf.text(
'N° ' +
document.getElementById('numeroFormulario').innerText,
160,
24
);

/* DATOS */

pdf.setTextColor(
0,
0,
0
);

pdf.setFont(
'helvetica',
'normal'
);

pdf.setFontSize(11);

let y = 55;

function addField(label,value){

pdf.setFont(
'helvetica',
'bold'
);

pdf.text(
label + ':',
15,
y
);

pdf.setFont(
'helvetica',
'normal'
);

pdf.text(
String(value || '-'),
60,
y
);

y += 10;

}

addField(
'Fecha',
document.getElementById('fecha').value
);

addField(
'Compañía',
document.getElementById('compania').value
);

addField(
'Marca',
document.getElementById('marca').value
);

addField(
'Modelo',
document.getElementById('modelo').value
);

addField(
'Año',
document.getElementById('anio').value
);

addField(
'Color',
document.getElementById('color').value
);

addField(
'PPU',
document.getElementById('ppu').value
);

addField(
'RUC',
document.getElementById('ruc').value
);

addField(
'RUE',
document.getElementById('rue').value
);

/* OBSERVACIONES */

pdf.setFont(
'helvetica',
'bold'
);

pdf.text(
'Observaciones:',
15,
y + 5
);

pdf.setFont(
'helvetica',
'normal'
);

const observaciones =
document.getElementById(
'observaciones'
).value || '-';

const lineas =
pdf.splitTextToSize(
observaciones,
170
);

pdf.text(
lineas,
15,
y + 15
);

y += 40;

/* =========================
   FOTOS ORGANIZADAS
========================= */

pdf.setFont(
'helvetica',
'bold'
);

pdf.setFontSize(14);

pdf.text(
'REGISTRO FOTOGRÁFICO',
15,
y
);

y += 8;

/* MARCO GENERAL */

pdf.setDrawColor(
180,
180,
180
);

pdf.roundedRect(
10,
y,
190,
95,
4,
4
);

/* TAMAÑO FIJO */

const fotoWidth = 55;
const fotoHeight = 28;

let columna = 0;
let fila = 0;

for(let i=0;i<6;i++){

const preview =
document.getElementById(
'preview' + i
);

const x =
15 + (columna * 60);

const yActual =
y + 8 + (fila * 38);

/* MARCO FOTO */

pdf.roundedRect(
x,
yActual,
fotoWidth,
fotoHeight,
2,
2
);

if(
preview &&
preview.src &&
preview.src.startsWith('data:image')
){

try {

pdf.addImage(
preview.src,
'JPEG',
x,
yActual,
fotoWidth,
fotoHeight
);

}catch(e){

console.log(
'Error imagen ' + i
);

}

}

columna++;

if(columna === 3){

columna = 0;
fila++;

}

}

/* BAJAR ZONA FIRMAS */

y = y + 115;

/* =========================
   FIRMAS
========================= */

pdf.line(
20,
270,
90,
270
);

pdf.line(
120,
270,
190,
270
);

pdf.setFontSize(10);

pdf.text(
document.getElementById(
'nombreResponsable'
).value || 'Responsable de Destruir',
20,
278
);

pdf.text(
document.getElementById(
'cargoResponsable'
).value || '',
20,
284
);

pdf.text(
document.getElementById(
'nombreAutoriza'
).value || 'Autoriza Destrucción',
120,
278
);

pdf.text(
document.getElementById(
'cargoAutoriza'
).value || '',
120,
284
);

/* GUARDAR PDF */

pdf.save(
'Formulario_Bomberos_Temuco.pdf'
);

}catch(error){

console.error(error);

alert(
'No se pudo generar PDF'
);

}

}