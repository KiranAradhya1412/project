const menuToggle = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');

if (menuToggle && navLinks) {
  menuToggle.addEventListener('click', () => {
    navLinks.classList.toggle('open');
  });
}

const contactForms = document.querySelectorAll('.contact-form');

if (contactForms.length) {
  contactForms.forEach((form) => {
    form.addEventListener('submit', async (event) => {
      event.preventDefault();

      const button = form.querySelector('button[type="submit"]');
      const nameInput = form.querySelector('input[name="name"]');
      const emailInput = form.querySelector('input[name="email"]');
      const messageInput = form.querySelector('textarea[name="message"]');

      const name = nameInput?.value.trim();
      const email = emailInput?.value.trim();
      const message = messageInput?.value.trim();

      if (!name || !email || !message) {
        if (button) {
          button.textContent = 'Please fill all fields';
          setTimeout(() => {
            button.textContent = 'Send Message';
          }, 2000);
        }
        return;
      }

      if (button) {
        button.disabled = true;
        button.textContent = 'Sending...';
      }

      try {
        const response = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, message })
        });

        const data = await response.json();

        if (response.ok) {
          if (button) {
            button.textContent = 'Message sent!';
          }
          form.reset();
        } else {
          if (button) {
            button.textContent = data.error || 'Send failed';
            setTimeout(() => {
              button.textContent = 'Send Message';
              button.disabled = false;
            }, 2500);
          }
        }
      } catch (error) {
        if (button) {
          button.textContent = 'Send failed';
          setTimeout(() => {
            button.textContent = 'Send Message';
            button.disabled = false;
          }, 2500);
        }
      }
    });
  });
}

const chatbotToggle = document.getElementById('chatbotToggle');
const chatbotPanel = document.getElementById('chatbotPanel');
const chatbotClose = document.getElementById('chatbotClose');
const chatbotForm = document.getElementById('chatbotForm');
const chatbotInput = document.getElementById('chatbotInput');
const chatbotMessages = document.getElementById('chatbotMessages');

function addMessage(text, sender) {
  const message = document.createElement('div');
  message.className = `message ${sender}`;
  message.textContent = text;
  chatbotMessages.appendChild(message);
}

async function getBotReply(userText) {
  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: userText })
    });

    const data = await response.json();
    return data.reply || 'Sorry, I could not generate a response.';
  } catch (error) {
    return 'Sorry, the AI service is temporarily unavailable.';
  }
}

if (chatbotToggle && chatbotPanel && chatbotClose && chatbotForm && chatbotInput && chatbotMessages) {
  chatbotToggle.addEventListener('click', () => {
    chatbotPanel.classList.toggle('open');
  });

  chatbotClose.addEventListener('click', () => {
    chatbotPanel.classList.remove('open');
  });

  chatbotForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const userText = chatbotInput.value.trim();
    if (!userText) return;

    addMessage(userText, 'user');
    chatbotInput.value = '';

    const reply = await getBotReply(userText);
    addMessage(reply, 'bot');
    chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
  });
}
