const imagensFundo = [
    'image_026306.png',
    'image_0262e3.png',
    'image_02626e.png',
    'image_025fbd.png',
    'image_025f84.png',
    'image_025f61.png'
];

const container = document.getElementById('carousel-bg');

imagensFundo.forEach((img, index) => {
    const div = document.createElement('div');
    div.classList.add('carousel-slide');
    div.style.backgroundImage = `url('${img}')`;
    
    if (index === 0) {
        div.classList.add('active');
    }
    
    container.appendChild(div);
});

const slides = document.querySelectorAll('.carousel-slide');
let indiceAtual = 0;

function trocarFundo() {
    slides[indiceAtual].classList.remove('active');
    indiceAtual = (indiceAtual + 1) % slides.length;
    slides[indiceAtual].classList.add('active');
}

setInterval(trocarFundo, 5000);