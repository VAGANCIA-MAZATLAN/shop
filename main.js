function show(){
    document.querySelector('.hamburger').classList.toggle('open')
    document.querySelector('.navigation').classList.toggle('active')
}


// APARICIÓN DE HEADER //
const header = document.querySelector("header");

window.addEventListener("scroll", () => {
  const triggerPoint = window.innerHeight * 0.125; // 12.5vh

  if (window.scrollY > triggerPoint) {
    header.classList.add("scrolled");
  } else {
    header.classList.remove("scrolled");
  }
});












document.addEventListener("DOMContentLoaded", () => {

  const transition = document.getElementById("page-transition");
  if (!transition) return;

  // ===== Animación al hacer click en links =====
  document.querySelectorAll("a[href]").forEach(link => {

    const href = link.getAttribute("href");

    /* ===== LINKS QUE NO DEBEN ANIMAR ===== */
    if (!href || href.startsWith("#") || href.startsWith("http") ||
        href.startsWith("mailto") || href.startsWith("tel")) return;

    // ❌ catalogo → producto (click en gorra)
    if (link.closest(".catalogo-grid")) return;

    // ❌ producto → catalogo (tachita)
    if (link.classList.contains("cerrar-producto")) return;

    /* ===== LINKS QUE SÍ ANIMAN ===== */
    link.addEventListener("click", e => {
      e.preventDefault();

      transition.classList.add("show"); // animación de salida

      setTimeout(() => {
        window.location.href = href;
      }, 500); // tiempo de la animación
    });

  });



function animatePageTransitionAndGo(url) {
    const transition = document.getElementById("page-transition");
    if (!transition) {
      window.location.href = url;
      return;
    }
    transition.classList.add("show"); // animación de salida
    setTimeout(() => {
      window.location.href = url;
    }, 500); // tiempo de la animación
  }

  // Botón "Comprar ahora" en producto
  const btnComprarAhora = document.querySelector(".btn-comprar");
  if (btnComprarAhora) {
    btnComprarAhora.addEventListener("click", () => {
      // tu lógica de stock ya existente
      // ...

      animatePageTransitionAndGo("checkout.html");
    });
  }

  // Botón "Finalizar pedido" en carrito
  const btnFinalizar = document.querySelector(".cart-checkout");
  if (btnFinalizar) {
    btnFinalizar.addEventListener("click", () => {
      if (cart.length === 0) {
        customAlert("TU CARRITO ESTÁ VACÍO");
        return;
      }
      animatePageTransitionAndGo("checkout.html");
    });
  }

});









(function() {
  window.customAlert = function(message) {
    const modal = document.getElementById("customAlert");
    const content = modal.querySelector(".modal-content");
    modal.querySelector(".alert-message").textContent = message;

    // Abrir modal
    modal.classList.remove("hide"); // quitar clase hide por si quedó
    modal.classList.add("show");

    // Botón de aceptar
    modal.querySelector("#alertBtn").onclick = function() {
      // iniciar animación de salida
      modal.classList.remove("show");
      modal.classList.add("hide");

      // esperar duración de transición de salida
      setTimeout(() => {
        modal.classList.remove("hide");
      }, 500); // coincide con transition de salida
    };
  };
})();

/*
document.querySelectorAll(".faq-box").forEach(box => {
  box.addEventListener("click", () => {

    const item = box.parentElement;

    document.querySelectorAll(".faq-item").forEach(i => {
      if (i !== item) i.classList.remove("active");
    });

    item.classList.toggle("active");

  });
});
*/





















































































document.addEventListener("mousemove", (e) => {
  const target = e.target.closest(
    ".faq-box, .btn_1, .btn_1_comprar, .btn_1_comprar_1, .btn-comprar, .btn-add, .cart-checkout, .producto-carrito, .qty-btn, .cantidad button, .arrow, .cerrar-producto, .cart-qty button, .thankyou-wrapper button, .btn_2, .btn-carrito, .btn-carrito-icon, .cantidad-pill, .descripcion-card, .pay-btn, #alertBtn, .toggle-order"
  );
  if (!target) return;

  const rect = target.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;

  target.style.setProperty("--x", `${x}px`);
  target.style.setProperty("--y", `${y}px`);
});












































































// =========================
// ACORDEÓN PREGUNTAS FRECUENTES
// =========================
document.querySelectorAll(".faq-box").forEach((box) => {
  box.addEventListener("click", () => {
    const estabaAbierto = box.classList.contains("active");

    // Cierra los demás recuadros para mantener limpio el acordeón
    document.querySelectorAll(".faq-box").forEach((item) => {
      item.classList.remove("active");
    });

    if (!estabaAbierto) {
      box.classList.add("active");
    }
  });
});























document.addEventListener("mousemove", (e) => {
  const target = e.target.closest(
    ".btn-liquid-hero, .faq-box, .btn_1, .btn_1_comprar, .btn_1_comprar_1, .btn-comprar, .btn-add, .cart-checkout, .producto-carrito, .qty-btn, .cantidad button, .arrow, .cerrar-producto, .cart-qty button, .thankyou-wrapper button, .btn_2, .btn-carrito, .btn-carrito-icon, .cantidad-pill, .descripcion-card, .pay-btn, #alertBtn, .toggle-order"
  );
  if (!target) return;

  const rect = target.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;

  target.style.setProperty("--x", `${x}px`);
  target.style.setProperty("--y", `${y}px`);
});





















// Bloqueo global para evitar arrastrar o guardar imágenes
document.addEventListener("dragstart", (e) => {
  if (e.target.tagName === "IMG") {
    e.preventDefault();
  }
});

document.addEventListener("contextmenu", (e) => {
  if (e.target.tagName === "IMG") {
    e.preventDefault();
  }
});














































// Activa el Hero únicamente cuando la imagen de fondo termina de cargar
document.addEventListener("DOMContentLoaded", () => {
  const heroBg = document.querySelector(".mask-bg");
  const heroImg = document.getElementById("hero-img");

  if (!heroBg || !heroImg) return;

  const activarHero = () => {
    heroBg.classList.add("hero-loaded");
  };

  if (heroImg.complete && heroImg.naturalWidth > 0) {
    activarHero();
  } else {
    heroImg.addEventListener("load", activarHero, { once: true });
    heroImg.addEventListener("error", activarHero, { once: true });
  }
});











// Acordeón del recuadro Descripción solo en celular
const descripcionCard = document.getElementById("descripcion-card");
if (descripcionCard) {
  descripcionCard.addEventListener("click", () => {
    if (window.innerWidth <= 960) {
      descripcionCard.classList.toggle("active");
    }
  });
}










// Resplandor radial para el botón Pagar Ahora en Checkout
const payNowBtn = document.getElementById("payNow");
if (payNowBtn) {
  payNowBtn.addEventListener("mousemove", (e) => {
    const rect = payNowBtn.getBoundingClientRect();
    payNowBtn.style.setProperty("--x", `${e.clientX - rect.left}px`);
    payNowBtn.style.setProperty("--y", `${e.clientY - rect.top}px`);
  });
}

// Resplandor radial para el botón "Gracias por Comprar"
document.querySelectorAll(".btn_1_comprar_1").forEach((btn) => {
  btn.addEventListener("mousemove", (e) => {
    const rect = btn.getBoundingClientRect();
    btn.style.setProperty("--x", `${e.clientX - rect.left}px`);
    btn.style.setProperty("--y", `${e.clientY - rect.top}px`);
  });
});