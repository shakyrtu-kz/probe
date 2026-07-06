document.addEventListener("DOMContentLoaded", function() {
    const config = INVITATION_CONFIG;
    
    // Элементтерге файлдарды байлау
    document.getElementById("envelopeImg").src = config.envelopeImage;
    document.querySelector("#promoVideo source").src = config.mainVideo;
    document.getElementById("imgSection1").src = config.image1;
    document.getElementById("imgSection2").src = config.image2;
    document.getElementById("interactiveZone").style.backgroundImage = `url('${config.blankBg}')`;

    // URL-ДЕН ТЕК ҚОНАҚТЫҢ АТЫН ОҚУ ЖӘНЕ ШЫҒАРУ
    const urlParams = new URLSearchParams(window.location.search);
    const guestParam = urlParams.get('guest');
    const guestContainer = document.querySelector(".guest-overlay-box");

    if (guestParam) {
        const cleanName = guestParam.replace(/\+/g, ' ');
        guestContainer.innerHTML = `<div class="guest-name-line">${cleanName}</div>`;
    } else {
        // Сілтемеде есім жазылмаса, бос тұрады немесе «қонақтар» деп шығады
        guestContainer.innerHTML = `<div class="guest-name-line">қонақтар!</div>`;
    }

    // КОНВЕРТТІ АШУ АНИМАЦИЯСЫ
    document.getElementById("envelopeOverlay").onclick = function() {
        this.style.transition = "opacity 0.8s ease, transform 0.8s ease";
        this.style.opacity = "0";
        this.style.transform = "scale(0.95)";
        
        setTimeout(() => {
            this.classList.add("hidden");
            document.getElementById("mainContent").classList.remove("hidden");
            document.getElementById("musicBtn").classList.remove("hidden");
            
            const video = document.getElementById("promoVideo");
            video.load();
            video.play();
            
            const audio = document.getElementById("bgMusic");
            audio.src = config.musicUrl;
            audio.play().then(() => {
                document.getElementById("musicBtn").classList.add("playing");
            }).catch(e => console.log("Музыка блокталды"));
        }, 800);
    };

    // МУЗЫКА БАТЫРМАСЫНЫҢ ЖҰМЫСЫ
    document.getElementById("musicBtn").onclick = function() {
        const audio = document.getElementById("bgMusic");
        if (audio.paused) {
            audio.play();
            this.classList.add("playing");
        } else {
            audio.pause();
            this.classList.remove("playing");
        }
    };

    // ТАЙМЕР
    const targetTime = new Date(config.weddingDate).getTime();
    setInterval(function() {
        const now = new Date().getTime();
        const diff = targetTime - now;
        if (diff < 0) return;

        document.getElementById("days").innerText = String(Math.floor(diff / (1000 * 60 * 60 * 24))).padStart(2, '0');
        document.getElementById("hours").innerText = String(Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))).padStart(2, '0');
        document.getElementById("minutes").innerText = String(Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))).padStart(2, '0');
        document.getElementById("seconds").innerText = String(Math.floor((diff % (1000 * 60)) / 1000)).padStart(2, '0');
    }, 1000);

    // RSVP ЖІБЕРУ
    document.getElementById("rsvpForm").onsubmit = function(e) {
        e.preventDefault();
        const data = {
            type: 'rsvp',
            name: document.getElementById("rsvpName").value,
            phone: document.getElementById("rsvpPhone").value,
            attendance: document.querySelector('input[name="attendance"]:checked').value
        };
        fetch(config.googleScriptUrl, { method: 'POST', mode: 'no-cors', body: JSON.stringify(data) });
        this.classList.add("hidden");
        document.getElementById("rsvpSuccess").classList.remove("hidden");
    };

    // ТІЛЕКТЕРДІ ЖІБЕРУ
    document.getElementById("wishForm").onsubmit = function(e) {
        e.preventDefault();
        const data = {
            type: 'wish',
            name: document.getElementById("wishName").value,
            text: document.getElementById("wishText").value
        };
        fetch(config.googleScriptUrl, { method: 'POST', mode: 'no-cors', body: JSON.stringify(data) }).then(() => {
            alert("Ақ тілегіңіз қабылданды! Рақмет! ✨");
            document.getElementById("wishForm").reset();
            loadWishes(); 
        });
    };

    // ТІЛЕКТЕРДІ ЖҮКТЕУ
    function loadWishes() {
        fetch(config.googleScriptUrl)
        .then(res => res.json())
        .then(wishes => {
            const track = document.getElementById("carouselTrack");
            track.innerHTML = "";
            if (!wishes || wishes.length === 0) {
                track.innerHTML = '<div class="wish-item"><p>"Алғашқы ақ тілек қалдырушы сіз болыңыз!"</p></div>';
                return;
            }
            wishes.reverse().forEach(wish => {
                const div = document.createElement("div");
                div.className = "wish-item";
                div.innerHTML = `<p>"${wish.text}"</p><span>— ${wish.name}</span>`;
                track.appendChild(div);
            });
            startSlider();
        }).catch(err => console.log("Қате"));
    }

    let sliderInterval;
    function startSlider() {
        clearInterval(sliderInterval);
        const track = document.getElementById("carouselTrack");
        const items = document.querySelectorAll(".wish-item");
        let idx = 0;
        if(items.length <= 1) return;

        sliderInterval = setInterval(() => {
            idx++;
            if(idx >= items.length) idx = 0;
            track.style.transform = `translateX(-${idx * 100}%)`;
        }, 4000);
    }

    loadWishes();
});