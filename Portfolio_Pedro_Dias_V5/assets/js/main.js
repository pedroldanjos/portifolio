(() => {
  const config = window.PEDRO_CONFIG || {};
  const $ = selector => document.querySelector(selector);
  const menu = $('#menu'), toggle = $('#menu-button');
  const choice = $('#service-choice'), submit = $('#submit'), hint = $('#contact-hint');
  const status = $('#form-status'), fallback = $('#copy-fallback');
  const digits = String(config.whatsapp || '').replace(/\D/g, '');
  const phone = /^[1-9]\d{10,14}$/.test(digits) ? digits : '';
  const email = String(config.email || '').trim();
  const instagram = String(config.instagram || '').trim();
  const whatsAppURL = text => 'https://wa.me/' + phone + '?text=' + encodeURIComponent(text);
  const direct = whatsAppURL('Olá, Pedro! Vi seu portfólio e gostaria de um orçamento.');
  const formatted = phone.replace(/^55(\d{2})(\d{4,5})(\d{4})$/, '($1) $2-$3');
  const icon = name => '<svg class="icon" aria-hidden="true"><use href="#i-' + name + '"/></svg>';

  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    menu.classList.toggle('is-open', open);
  }
  toggle.addEventListener('click', () => {
    const opening = toggle.getAttribute('aria-expanded') !== 'true';
    setMenu(opening);
    if (opening) menu.querySelector('a').focus({ preventScroll:true });
  });
  document.addEventListener('click', e => {
    if (!toggle.contains(e.target)) setMenu(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.classList.contains('is-open')) {
      setMenu(false);
      toggle.focus();
    }
  });
  document.addEventListener('focusin', e => {
    if (!menu.contains(e.target) && !toggle.contains(e.target)) setMenu(false);
  });
  if (config.location) {
    $('#hero-location').textContent = config.location;
    $('#contact-location').textContent = config.location;
  } else {
    document.querySelectorAll('.location').forEach(el => el.hidden = true);
  }
  $('#year').textContent = new Date().getFullYear();
  document.querySelectorAll('[data-service]').forEach(link => {
    link.addEventListener('click', () => {
      choice.value = link.dataset.service;
      status.textContent = '';
    });
  });

  function setDestination(link, url) {
    link.href = url;
    if (url.startsWith('https:')) {
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    }
  }
  const copyStatus = $('#copy-status');
  let copyTimer;
  function addLink(symbol, title, label, url, value) {
    const container = document.createElement('div');
    container.className = 'contact-channel ' + symbol;
    const link = document.createElement('a');
    link.className = 'channel-link';
    setDestination(link, url);
    link.innerHTML = '<span class="channel-icon">' + icon(symbol) + '</span><span class="channel-info"><b></b><span></span></span>';
    link.querySelector('b').textContent = title;
    link.querySelector('.channel-info span').textContent = label;
    container.append(link);
    if (value) {
      const button = document.createElement('button');
      const description = symbol === 'whatsapp' ? 'Copiar telefone' : 'Copiar e-mail';
      button.type = 'button';
      button.className = 'copy-button';
      button.title = description;
      button.setAttribute('aria-label', description);
      button.innerHTML = icon('copy');
      button.addEventListener('click', async () => {
        clearTimeout(copyTimer);
        document.querySelectorAll('.copy-button.copied').forEach(el => {
          el.classList.remove('copied');
          el.innerHTML = icon('copy');
        });
        try {
          await navigator.clipboard.writeText(value);
          copyStatus.textContent = symbol === 'whatsapp' ? 'Telefone copiado.' : 'E-mail copiado.';
          button.classList.add('copied');
          button.innerHTML = icon('check');
        } catch {
          const range = document.createRange();
          range.selectNodeContents(link.querySelector('.channel-info span'));
          const selection = window.getSelection();
          selection.removeAllRanges();
          selection.addRange(range);
          copyStatus.textContent = 'Contato selecionado. Use a opção Copiar do seu dispositivo.';
        }
        copyTimer = setTimeout(() => {
          button.classList.remove('copied');
          button.innerHTML = icon('copy');
          copyStatus.textContent = '';
        }, 3000);
      });
      container.append(button);
    }
    $('#contact-links').append(container);
  }
  if (phone) {
    addLink('whatsapp', 'WhatsApp', formatted, direct, '+' + phone);
    setDestination($('#hero-chat'), direct);
    $('#hero-chat').innerHTML = icon('whatsapp') + ' Falar no WhatsApp';
  }
  if (email) addLink(/@gmail\.com$/i.test(email) ? 'gmail' : 'mail', 'E-mail', email, 'mailto:' + email, email);
  if (/^https:\/\/(www\.)?instagram\.com\//i.test(instagram)) {
    addLink('instagram', 'Instagram', 'Visitar perfil', instagram);
  }
  if (phone) {
    submit.classList.add('whatsapp');
    submit.innerHTML = icon('whatsapp') + ' Conversar pelo WhatsApp';
  } else if (email) {
    submit.innerHTML = icon('mail') + ' Preparar e-mail';
    hint.textContent = 'A mensagem será aberta no seu aplicativo de e-mail.';
  } else {
    hint.textContent = 'O contato ainda não foi configurado. Você poderá copiar a mensagem.';
  }
  $('#contact-form').addEventListener('input', () => {
    status.textContent = '';
    fallback.hidden = true;
  });
  $('#contact-form').addEventListener('submit', async e => {
    e.preventDefault();
    fallback.hidden = true;
    const name = $('#client-name').value.trim(), service = choice.value, message = $('#message').value.trim();
    if (!name || !message || !service) {
      status.textContent = 'Preencha seu nome, o serviço e a descrição.';
      (!name ? $('#client-name') : !service ? choice : $('#message')).focus();
      return;
    }
    const text = 'Olá, Pedro! Meu nome é ' + name + '.\n\nTenho interesse em ' + service + '.\n\n' + message;
    if (phone) {
      window.open(whatsAppURL(text), '_blank', 'noopener,noreferrer');
      status.textContent = 'A mensagem está pronta. Se o WhatsApp não abrir, verifique se o navegador bloqueou a nova aba.';
    } else if (email) {
      window.location.href = 'mailto:' + email + '?subject=' + encodeURIComponent('Orçamento — ' + service) + '&body=' + encodeURIComponent(text);
      status.textContent = 'Mensagem preparada para seu aplicativo de e-mail.';
    } else {
      try {
        await navigator.clipboard.writeText(text);
        status.textContent = 'Mensagem copiada.';
      } catch {
        fallback.value = text;
        fallback.hidden = false;
        fallback.focus();
        fallback.select();
        status.textContent = 'Copie a mensagem abaixo.';
      }
    }
  });
})();
