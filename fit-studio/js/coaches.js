(() => {
    const modal = document.querySelector('.program');
    if (!modal?.showModal) return;
    const tabs = [...modal.querySelectorAll('.program-tabs button')];
    const panels = modal.querySelectorAll('p');
    const portrait = modal.querySelector('img');
    function change(index) {
        tabs.forEach((tab, i) => {
            tab.setAttribute('aria-pressed', String(i === index));
            panels[i].hidden = i !== index;
        });
        portrait.src = document.querySelectorAll('.coach img')[index].src;
        if (!matchMedia('(prefers-reduced-motion: reduce)').matches) portrait.animate([{opacity:.25, transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:320});
    }
    tabs.forEach((tab, i) => tab.addEventListener('click', () => change(i)));
    document.querySelectorAll('[data-coach]').forEach(button => {
        button.addEventListener('click', event => {
            event.preventDefault();
            change(Number(button.dataset.coach));
            modal.showModal();
        });
    });
    modal.addEventListener('click', event => {
        if (event.target.closest('.program-close, .program-faq')) modal.close();
        if (event.target !== modal) return;
        const r = modal.getBoundingClientRect();
        if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) modal.close();
    });
})();
