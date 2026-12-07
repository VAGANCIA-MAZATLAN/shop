let currentScale = 1;
let isAnimating = false;
let currentTranslate = 0;

// =========================
// PRODUCTO INDIVIDUAL
// =========================

// Obtener ID del producto desde la URL
const params = new URLSearchParams(window.location.search);
const id = params.get("id");

// Buscar producto en el catálogo
const producto = productos.find(p => p.id === id);

// Elementos DOM
const img = document.getElementById("producto-imagen");
const tieneMouse = window.matchMedia("(hover: hover) and (pointer: fine)");

// 🔥 FIX PARA QUE EL HOVER DE 1s FUNCIONE CON EL SLIDE
img.addEventListener("mouseenter", () => {
  if (!tieneMouse.matches || isAnimating) return;
  currentScale = 1.1;
  aplicarTransform(currentTranslate);
});

img.addEventListener("mouseleave", () => {
  if (!tieneMouse.matches || isAnimating) return;
  currentScale = 1;
  aplicarTransform(currentTranslate);
});

function aplicarTransform(x = 0) {
  currentTranslate = x;
  img.style.transform = `translateX(${x}px) scale(${currentScale})`;
}

const dotsContainer = document.getElementById("galeria-dots");
const thumbsContainer = document.getElementById("producto-thumbs");

const nombreEl = document.getElementById("producto-nombre");
const precioEl = document.getElementById("producto-precio");
const precioOriginalEl = document.getElementById("producto-precio-original");
const descuentoEl = document.getElementById("producto-descuento");
const marcaEl = document.getElementById("producto-marca");
const descripcionEl = document.getElementById("producto-descripcion");

const btnLeft = document.querySelector(".arrow.left");
const btnRight = document.querySelector(".arrow.right");

let index = 0;
let cantidad = 1;

// =========================
// RENDER PRODUCTO
// =========================
if (producto) {


  
document.title = `${producto.nombre}`;

  nombreEl.textContent = producto.nombre;
  precioEl.textContent = `$${producto.precio}`;
  marcaEl.textContent = producto.marca;
  descripcionEl.innerHTML = producto.descripcion.replace(/\n/g, "<br>");

  if (producto.precioOriginal && producto.precioOriginal > producto.precio) {
    if (precioOriginalEl) {
      precioOriginalEl.textContent = `$${producto.precioOriginal}`;
      precioOriginalEl.style.display = "inline-block";
    }
    if (descuentoEl) {
      const ahorro = Math.round(((producto.precioOriginal - producto.precio) / producto.precioOriginal) * 100);
      descuentoEl.textContent = `AHORRAS ${ahorro}%`;
      descuentoEl.style.display = "inline-flex";
    }
  }

  img.src = producto.imagenes[index];

  // 🔥 PRELOAD IMÁGENES (EVITA FLASH)
  producto.imagenes.forEach(src => {
    const imgPreload = new Image();
    imgPreload.src = src;
  });

  crearThumbsLaterales();
  crearDots();
  actualizarDots();




}

// =========================
// GALERÍA
// =========================

function actualizarImagen() {
  img.src = producto.imagenes[index];
  actualizarDots();
}

// =========================
// MINIATURAS LATERALES (PC)
// =========================
function crearThumbsLaterales() {
  if (!thumbsContainer) return;
  thumbsContainer.innerHTML = "";

  producto.imagenes.forEach((src, i) => {
    const box = document.createElement("div");
    box.className = "thumb-box";
    if (i === index) box.classList.add("active");

    const thumbImg = document.createElement("img");
    thumbImg.src = src;
    box.appendChild(thumbImg);

    box.addEventListener("click", () => {
      if (isAnimating || i === index) return;
      const dir = i > index ? "right" : "left";
      slideTo(dir, i);
    });

    thumbsContainer.appendChild(box);
  });
}

function actualizarThumbsLaterales() {
  if (!thumbsContainer) return;
  const boxes = thumbsContainer.querySelectorAll(".thumb-box");
  boxes.forEach((box, i) => {
    box.classList.toggle("active", i === index);
  });
}

// =========================
// DOTS
// =========================
function crearDots() {
  dotsContainer.innerHTML = "";

  producto.imagenes.forEach((_, i) => {
    const dot = document.createElement("span");

    dot.addEventListener("click", () => {
      index = i;
      actualizarImagen();
    });

    dotsContainer.appendChild(dot);
  });
}

function actualizarDots() {
  const dots = dotsContainer.querySelectorAll("span");
  dots.forEach((dot, i) => {
    dot.classList.toggle("active", i === index);
  });
  actualizarThumbsLaterales();
}

// =========================
// CANTIDAD
// =========================
const cantidadEl = document.getElementById("cantidad");
const cantidadPill = document.querySelector(".cantidad-pill");
const cantidadWrapper = document.getElementById("cantidad-wrapper");

function lanzarPlusOne() {
  if (!cantidadWrapper) return;

  const badge = document.createElement("span");
  badge.className = "floating-plus-one";
  badge.textContent = "+1";

  cantidadWrapper.appendChild(badge);

  setTimeout(() => {
    badge.remove();
  }, 850);
}

function animarCantidad(tipo) {
  if (!cantidadPill || !cantidadEl) return;

  cantidadPill.classList.remove("anim-inc", "anim-dec");
  cantidadEl.classList.remove("num-up", "num-down");

  void cantidadPill.offsetWidth;

  if (tipo === "inc") {
    cantidadPill.classList.add("anim-inc");
    cantidadEl.classList.add("num-up");
    lanzarPlusOne();
  } else {
    cantidadPill.classList.add("anim-dec");
    cantidadEl.classList.add("num-down");
  }
}

document.getElementById("mas").addEventListener("click", () => {
  obtenerStock(producto.id, (stock) => {
    const enCarrito = cantidadEnCarrito(producto.id);
    const disponible = stock - enCarrito;

    if (cantidad < disponible) {
      cantidad++;
      cantidadEl.textContent = cantidad;
      animarCantidad("inc");
    } else {
      customAlert(`Solo quedan ${disponible} unidad/es disponibles`);
    }
  });
});

document.getElementById("menos").addEventListener("click", () => {
  if (cantidad > 1) {
    cantidad--;
    cantidadEl.textContent = cantidad;
    animarCantidad("dec");
  }
});

// =========================
// AGREGAR AL CARRITO
// =========================
const btnCarrito = document.querySelector(".btn-carrito-icon") || document.querySelector(".btn-carrito");

btnCarrito.addEventListener("click", () => {
  if (!producto) return;

  obtenerStock(producto.id, (stock) => {

    const yaEnCarrito = cantidadEnCarrito(producto.id);
    const disponible = stock - yaEnCarrito;

    // ❌ YA NO HAY DISPONIBLE
    if (disponible <= 0) {
      customAlert("NOS QUEDAMOS SIN STOCK PARA ESTA GORRA");
      bloquearCompra();
      return;
    }

    // ❌ QUIERE MÁS DE LO DISPONIBLE
    if (cantidad > disponible) {
      customAlert(
        `SOLO PUDIMOS AGREGAR ${disponible} GORRA(S) PORQUE NOS QUEDAMOS SIN STOCK`
      );

      addToCart({
        id: producto.id,
        nombre: producto.nombre,
        precio: producto.precio,
        imagen: producto.imagenes[0],
        qty: disponible
      });

      bloquearCompra();
      openCart();
      return;
    }

    // ✅ TODO BIEN
    addToCart({
      id: producto.id,
      nombre: producto.nombre,
      precio: producto.precio,
      imagen: producto.imagenes[0],
      qty: cantidad
    });

    // 🔥 SI YA NO QUEDA STOCK, BLOQUEAR
    if (disponible - cantidad <= 0) {
      bloquearCompra();
    }

    openCart();
  });
});













// =========================
// COMPRAR AHORA (SIN TOCAR EL CARRITO GLOBAL)
// =========================
const btnComprarAhora = document.querySelector(".btn-comprar");

btnComprarAhora.addEventListener("click", () => {
  if (!producto) return;

  obtenerStock(producto.id, (stock) => {
    // Validamos contra el stock total de la tienda
    const disponible = stock;

    if (disponible <= 0) {
      customAlert("SIN STOCK DISPONIBLE");
      return;
    }

    let qtyFinal = cantidad;

    // Si el usuario pide más de lo que hay, ajustamos y mandamos la alerta que pediste
    if (cantidad > disponible) {
      qtyFinal = disponible;
      customAlert(`Solo se pudo agregar ${qtyFinal} gorras debido al stock`);
    }

    // Creamos el objeto temporal
    const compraExpress = [{
      id: producto.id,
      nombre: producto.nombre,
      precio: producto.precio,
      imagen: producto.imagenes[0],
      qty: qtyFinal
    }];

    // 🔥 USAMOS sessionStorage Y LA LLAVE QUE YA TIENE TU CHECKOUT.JS
    // Esto hace que el Checkout lo lea, pero el carrito de la tienda siga intacto.
    sessionStorage.setItem("checkoutCart", JSON.stringify(compraExpress));

    // Animación de salida
    const transition = document.getElementById("page-transition");
    if (transition) {
      transition.classList.add("show");
      setTimeout(() => {
        window.location.href = "checkout.html";
      }, 1200);
    } else {
      window.location.href = "checkout.html";
    }
  });
});




















































// rules_version = '2';
//service cloud.firestore {
//  match /databases/{database}/documents {
//    match /usuarios/{userId} {
//      allow read, write: if request.auth != null && request.auth.uid == userId;
//    }
//  }
//}



// =========================
// STOCK VISUAL + CONTROL
// =========================
const stockEl = document.getElementById("producto-stock");

let stockActual = 0;

if (producto && stockEl) {
  obtenerStock(producto.id, (stock) => {
    stockActual = stock;

    stockEl.classList.remove("stock-ok", "stock-low", "stock-out");

    if (stock <= 0) {
      stockEl.textContent = "SIN STOCK";
      stockEl.classList.add("stock-out");
      bloquearCompra();
    } 
    else if (stock <= 14) {
      stockEl.textContent = "POCO STOCK DISPONIBLE";
      stockEl.classList.add("stock-low");
    } 
    else {
      stockEl.textContent = "STOCK DISPONIBLE";
      stockEl.classList.add("stock-ok");
    }
  });
}

// =========================
// BLOQUEAR BOTONES
// =========================
function bloquearCompra() {
  const btnComprar = document.querySelector(".btn-comprar");
  const btnCarrito = document.querySelector(".btn-carrito-icon") || document.querySelector(".btn-carrito");

  if (btnComprar) btnComprar.disabled = true;
  if (btnCarrito) btnCarrito.disabled = true;

  if (btnComprar) btnComprar.style.opacity = "0.4";
  if (btnCarrito) btnCarrito.style.opacity = "0.4";
}
























































function desbloquearCompra() {
  const btnComprar = document.querySelector(".btn-comprar");
  const btnCarrito = document.querySelector(".btn-carrito-icon") || document.querySelector(".btn-carrito");

  if (btnComprar) {
    btnComprar.disabled = false;
    btnComprar.style.opacity = "1";
  }

  if (btnCarrito) {
    btnCarrito.disabled = false;
    btnCarrito.style.opacity = "1";
  }
}

function revisarStockProducto() {
  if (!producto) return;

  obtenerStock(producto.id, (stock) => {
    const enCarrito = cantidadEnCarrito(producto.id);
    const disponible = stock - enCarrito;

    if (disponible <= 0) {
      bloquearCompra();
    } else {
      desbloquearCompra();
    }
  });
}

















































































// ALERTA PERSONALIZADA


function customAlert(mensaje) {
  const alerta = document.createElement("div");
  alerta.className = "alerta-stock";
  alerta.textContent = mensaje;

  document.body.appendChild(alerta);

  setTimeout(() => alerta.classList.add("mostrar"), 50);

  setTimeout(() => {
    alerta.classList.remove("mostrar");
    setTimeout(() => alerta.remove(), 300);
  }, 3500);
}

































function actualizarEstadoBotonCarrito(idProducto) {
  const btn = document.querySelector(".btn-carrito-icon") || document.querySelector(".btn-carrito");
  if (!btn) return;

  const carrito = JSON.parse(localStorage.getItem("cart")) || [];
  const enCarrito = carrito.some(p => p.id === idProducto);

  btn.classList.toggle("disabled", enCarrito);
}






































// =========================
// SWIPE FINAL SIN FLASH REAL
// =========================

let startX = 0;
let currentX = 0;
let isDragging = false;
let moved = false;
let nextIndex = null; 

const container = document.querySelector(".producto-galeria");

// CLON
const imgClone = img.cloneNode();
imgClone.removeAttribute("id");
imgClone.style.position = "absolute";
imgClone.style.top = "2.5rem";
imgClone.style.left = "0";
imgClone.style.right = "0";
imgClone.style.margin = "0 auto";
imgClone.style.pointerEvents = "none";
imgClone.style.opacity = "0";
imgClone.style.transition = "none";

container.appendChild(imgClone);

// RESET
function resetImages() {
  img.style.transition = "none";
  imgClone.style.transition = "none";

  imgClone.style.top = `${img.offsetTop}px`;
  imgClone.style.width = `${img.offsetWidth}px`;

  currentTranslate = 0;
  aplicarTransform(0);
  imgClone.style.transform = "translateX(0)";
  imgClone.style.opacity = "0";
}

// START
img.addEventListener("touchstart", (e) => {
  if (isAnimating) return;

  startX = e.touches[0].clientX;
  currentX = startX;

  isDragging = true;
  moved = false;

  nextIndex = null; 

  resetImages();
});

// MOVE
img.addEventListener("touchmove", (e) => {
  if (!isDragging) return;

  currentX = e.touches[0].clientX;
  const diff = currentX - startX;

  if (Math.abs(diff) < 15) return;

  moved = true;

  imgClone.style.opacity = "1";

  aplicarTransform(diff);


  // 🔥 SOLO calcular UNA vez (CLAVE)
  if (nextIndex === null) {
    if (diff < 0) {
      nextIndex = (index + 1) % producto.imagenes.length;
    } else {
      nextIndex = (index - 1 + producto.imagenes.length) % producto.imagenes.length;
    }

    imgClone.src = producto.imagenes[nextIndex];
  }

  // mover clone
  if (diff < 0) {
    imgClone.style.transform = `translateX(${diff + container.offsetWidth}px)`;
  } else {
    imgClone.style.transform = `translateX(${diff - container.offsetWidth}px)`;
  }
});

// END
img.addEventListener("touchend", () => {
  if (!isDragging) return;
  isDragging = false;

  if (!moved) {
    resetImages();
    return;
  }

  const diff = currentX - startX;

  if (nextIndex === null) {
    resetImages();
    return;
  }  

  if (Math.abs(diff) > 50 && !isAnimating) {

  isAnimating = true;

    img.style.transition = "transform 0.4s cubic-bezier(0.4, 0, 0.2, 1)";
    imgClone.style.transition = "transform 0.4s cubic-bezier(0.4, 0, 0.2, 1)";

    let finalNextIndex = nextIndex;

    if (diff < 0) {
      aplicarTransform(-container.offsetWidth);
    } else {
      aplicarTransform(container.offsetWidth);
    }

    imgClone.style.transform = "translateX(0)";

    setTimeout(() => {

      index = finalNextIndex;
      img.src = producto.imagenes[index];

      // 🔥 RESET FORZADO PARA EVITAR SALTO EN CELULAR
      requestAnimationFrame(() => {
          resetImages();
          actualizarDots();
          
          setTimeout(() => {
              img.style.transition = ""; 
              isAnimating = false; 
          }, 50);
      });

    }, 400);

  } else {
    img.style.transition = "transform 0.3s ease";
    resetImages();
  }
});

// =========================
// BOTONES (PC CON SLIDE)
// =========================


// EVENTOS
btnLeft.addEventListener("click", () => {
  slideTo("left");
});

btnRight.addEventListener("click", () => {
  slideTo("right");
});










































// ========================= IMAGENES EN GRANDE //

// =========================
// VISOR IMAGENES (EXTRA)
// =========================

const visor = document.getElementById("visor-overlay");
const visorImg = document.getElementById("visor-img");
const visorThumbs = document.getElementById("visor-thumbs");
const visorClose = document.getElementById("visor-close");

// ABRIR VISOR AL HACER CLICK EN IMAGEN
img.addEventListener("click", (e) => {
  if (isDragging || moved) return;

  abrirVisor();
});

function abrirVisor() {
  visor.classList.add("active");
  crearMiniaturas();
  actualizarVisor();
}

// CERRAR
visorClose.addEventListener("click", () => {
  visor.classList.remove("active");
  resetZoom();
});

// CREAR MINIATURAS
function crearMiniaturas() {
  visorThumbs.innerHTML = "";

  producto.imagenes.forEach((src, i) => {
    const thumb = document.createElement("img");
    thumb.src = src;

    thumb.addEventListener("click", () => {
      index = i;
      actualizarVisor();
    });

    visorThumbs.appendChild(thumb);
  });
}

// ACTUALIZAR IMAGEN GRANDE
function actualizarVisor() {
  visorImg.src = producto.imagenes[index];

  const thumbs = visorThumbs.querySelectorAll("img");
  thumbs.forEach((t, i) => {
    t.classList.toggle("active", i === index);
  });

  resetZoom();
}

// =========================
// ZOOM + DRAG
// =========================

let scale = 1;
let posX = 0;
let posY = 0;
let isDraggingZoom = false;
let startXZoom = 0;
let startYZoom = 0;

// ZOOM CON SCROLL (PC)
visorImg.addEventListener("wheel", (e) => {
  e.preventDefault();

  scale += e.deltaY * -0.005;

  
  scale = Math.min(Math.max(1, scale), 4);

  aplicarTransformVisor();
});



// DRAG
visorImg.addEventListener("mousedown", (e) => {
  isDraggingZoom = true;
  startXZoom = e.clientX - posX;
  startYZoom = e.clientY - posY;
});



window.addEventListener("mousemove", (e) => {
  if (!isDraggingZoom) return;

  posX = e.clientX - startXZoom;
  posY = e.clientY - startYZoom;

  aplicarTransformVisor();
});

window.addEventListener("mouseup", () => {
  isDraggingZoom = false;
});

// TOUCH (MÓVIL)
visorImg.addEventListener("touchstart", (e) => {
  const touch = e.touches[0];
  isDraggingZoom = true;
  startXZoom = touch.clientX - posX;
  startYZoom = touch.clientY - posY;
});

visorImg.addEventListener("touchmove", (e) => {
  if (!isDraggingZoom) return;

  const touch = e.touches[0];
  posX = touch.clientX - startXZoom;
  posY = touch.clientY - startYZoom;

  aplicarTransformVisor();
});

visorImg.addEventListener("touchend", () => {
  isDraggingZoom = false;
});

// APPLY TRANSFORM
function aplicarTransformVisor() {
  visorImg.style.transform = `translate(${posX}px, ${posY}px) scale(${scale})`;
}

// RESET
function resetZoom() {
  scale = 1;
  posX = 0;
  posY = 0;
  aplicarTransformVisor();
}


































// Cerrar con picarle afuera //
visor.addEventListener("click", (e) => {
  const clickedInsideContent =
    e.target.closest(".visor-main") ||
    e.target.closest(".visor-thumbs") ||
    e.target.closest(".visor-close");

  if (!clickedInsideContent) {
    visor.classList.remove("active");
    resetZoom();
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && visor.classList.contains("active")) {
    visor.classList.remove("active");
    resetZoom();
  }
});


















function slideTo(direction, targetIndex = null) {
  if (isAnimating) return;

  isAnimating = true;
  currentScale = 1;
  img.style.pointerEvents = "none";

  const width = container.offsetWidth;

  let nextIdx;

  if (direction === "right") {
    nextIdx = targetIndex !== null ? targetIndex : (index + 1) % producto.imagenes.length;

    // Actualiza miniatura activa y dots al instante del clic
    const dots = dotsContainer.querySelectorAll("span");
    dots.forEach((dot, i) => dot.classList.toggle("active", i === nextIdx));
    if (thumbsContainer) {
      thumbsContainer.querySelectorAll(".thumb-box").forEach((box, i) => box.classList.toggle("active", i === nextIdx));
    }


    imgClone.style.top = `${img.offsetTop}px`;
    imgClone.style.width = `${img.offsetWidth}px`;
    imgClone.style.height = "auto";



    imgClone.src = producto.imagenes[nextIdx];
    imgClone.style.transition = "none";
    img.style.transition = "none";

    imgClone.style.transform = `translateX(${width}px)`;
    imgClone.style.opacity = "1";

    img.offsetWidth; 

    requestAnimationFrame(() => {
      img.style.transition = "transform 0.4s cubic-bezier(0.4, 0, 0.2, 1)";
      imgClone.style.transition = "transform 0.4s cubic-bezier(0.4, 0, 0.2, 1)";

      aplicarTransform(-width);
      imgClone.style.transform = "translateX(0)";
    });
  } 
  
    else {
      nextIdx = targetIndex !== null ? targetIndex : (index - 1 + producto.imagenes.length) % producto.imagenes.length;

      // Actualiza miniatura activa y dots al instante del clic
      const dots = dotsContainer.querySelectorAll("span");
      dots.forEach((dot, i) => dot.classList.toggle("active", i === nextIdx));
      if (thumbsContainer) {
        thumbsContainer.querySelectorAll(".thumb-box").forEach((box, i) => box.classList.toggle("active", i === nextIdx));
      }



      imgClone.style.top = `${img.offsetTop}px`;
      imgClone.style.width = `${img.offsetWidth}px`;
      imgClone.style.height = "auto";



      imgClone.src = producto.imagenes[nextIdx];
      imgClone.style.transition = "none";
      img.style.transition = "none";

      imgClone.style.transform = `translateX(-${width}px)`;
      imgClone.style.opacity = "1";

      img.offsetWidth;

      requestAnimationFrame(() => {
        img.style.transition = "transform 0.4s cubic-bezier(0.4, 0, 0.2, 1)";
        imgClone.style.transition = "transform 0.4s cubic-bezier(0.4, 0, 0.2, 1)";

        aplicarTransform(width);
        imgClone.style.transform = "translateX(0)";
      });
    }

  setTimeout(() => {
    index = nextIdx;
    img.src = producto.imagenes[index];

    img.style.transition = "none";
    imgClone.style.transition = "none";
    
    imgClone.style.transform = "";
    imgClone.style.opacity = "0";

    currentTranslate = 0; 
    aplicarTransform(0);
    
    actualizarDots();

    setTimeout(() => {
        img.style.transition = ""; 
        img.style.pointerEvents = "";
        isAnimating = false;

        if (tieneMouse.matches && img.matches(":hover")) {
          currentScale = 1.1;
          aplicarTransform(0);
        }
    }, 50);

  }, 400);
}



























// Tira continua con cruce imperceptible (0 parpadeos)
const btnCajaPersonalizada = document.getElementById('btn-caja-personalizada');

if (btnCajaPersonalizada) {
  let isSliding = false;

  btnCajaPersonalizada.addEventListener('click', () => {
    if (isSliding) return;

    const allPossibleDots = Array.from(
      document.querySelectorAll('.gallery-dot, .dot, .galeria-dots span, .galeria-dots button, [class*="dot"]')
    ).filter((el) => el.parentElement && el.parentElement.children.length >= 3);

    const thumbs = Array.from(
      document.querySelectorAll('.thumb-item, .miniatura, [class*="thumb"] img, [class*="thumb"]')
    );

    const items = allPossibleDots.length > 0 ? allPossibleDots : thumbs;
    if (items.length === 0) return;

    const targetIndex = items.length - 1;
    let currentIndex = items.findIndex((el) => el.classList.contains('active'));
    if (currentIndex === -1) currentIndex = 0;

    if (currentIndex >= targetIndex) return;

    const galleryWrapper = items[0].closest('section, .producto-galeria, .galeria-container, div')?.parentElement || document;
    const mainImg = Array.from(galleryWrapper.querySelectorAll('img')).find(
      (img) => img.offsetWidth > 180 && img.offsetHeight > 180
    );

    if (!mainImg || !mainImg.parentElement) {
      items[targetIndex].click();
      return;
    }

    isSliding = true;

    const container = mainImg.parentElement;
    const width = mainImg.offsetWidth;
    const height = mainImg.offsetHeight;
    const top = mainImg.offsetTop;
    const left = mainImg.offsetLeft;

    const thumbImgs = Array.from(galleryWrapper.querySelectorAll('img')).filter(
      (img) => img !== mainImg && img.offsetWidth > 20 && img.offsetWidth < 150
    );

    const slideSources = [];
    if (thumbImgs.length >= items.length) {
      for (let i = currentIndex; i <= targetIndex; i++) {
        slideSources.push(thumbImgs[i].src);
      }
    } else {
      for (let i = currentIndex; i <= targetIndex; i++) {
        items[i].click();
        slideSources.push(mainImg.src);
      }
    }

    const prevOverflow = container.style.overflow;
    const prevPosition = container.style.position;
    const prevPointerEvents = container.style.pointerEvents;
    const prevImgTransition = mainImg.style.transition;

    if (getComputedStyle(container).position === 'static') {
      container.style.position = 'relative';
    }
    container.style.overflow = 'hidden';
    container.style.pointerEvents = 'none';

    // Desactiva transiciones CSS de mainImg para que cambie al instante detrás de la cinta
    mainImg.style.transition = 'none';

    const strip = document.createElement('div');
    strip.style.position = 'absolute';
    strip.style.top = `${top}px`;
    strip.style.left = `${left}px`;
    strip.style.width = `${width * slideSources.length}px`;
    strip.style.height = `${height}px`;
    strip.style.display = 'flex';
    strip.style.zIndex = '5';
    strip.style.pointerEvents = 'none';
    strip.style.backgroundColor = '#ffffff';
    strip.style.willChange = 'transform, opacity';

    slideSources.forEach((src) => {
      const img = document.createElement('img');
      img.src = src;
      img.style.width = `${width}px`;
      img.style.height = `${height}px`;
      img.style.objectFit = getComputedStyle(mainImg).objectFit || 'contain';
      img.style.flexShrink = '0';
      img.style.display = 'block';
      strip.appendChild(img);
    });

    container.appendChild(strip);

    // Cambia mainImg a la última foto desde el principio (ya queda pintada y decodificada detrás)
    items[targetIndex].click();

    const stepsCount = slideSources.length - 1;
    const totalDuration = Math.min(2000, Math.max(1000, stepsCount * 75));
    const dotStepTime = totalDuration / stepsCount;

    for (let step = 1; step <= stepsCount; step++) {
      setTimeout(() => {
        items.forEach((d, idx) => d.classList.toggle('active', idx === currentIndex + step));
      }, dotStepTime * step);
    }

    const totalShift = -width * stepsCount;
    const anim = strip.animate(
      [
        { transform: 'translateX(0px)' },
        { transform: `translateX(${totalShift}px)` }
      ],
      {
        duration: totalDuration,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        fill: 'forwards'
      }
    );

    anim.onfinish = () => {
      // Disuelve la cinta en 70ms sobre mainImg ya visible debajo (eliminando cualquier salto visual)
      const fadeOut = strip.animate(
        [{ opacity: 1 }, { opacity: 0 }],
        { duration: 70, easing: 'linear', fill: 'forwards' }
      );

      fadeOut.onfinish = () => {
        strip.remove();
        mainImg.style.transition = prevImgTransition;
        container.style.pointerEvents = prevPointerEvents;
        container.style.overflow = prevOverflow;
        container.style.position = prevPosition;
        isSliding = false;
      };
    };
  });
}