// Dados de exemplo
const produtos = [
    { id: 1, nome: "Ração Premium para Cães", preco: 89.90, categoria: "cachorro", imagem: "./img/racaoPremiumCaes.jpg" },
    { id: 2, nome: "Ração Premium para Gatos", preco: 79.90, categoria: "gato", imagem: "./img/racaoPremiumGatos.jpg" },
    { id: 3, nome: "Brinquedo para Cães", preco: 24.90, categoria: "cachorro", imagem: "./img/brinquedoParaCaes.jpg" },
    { id: 4, nome: "Arranhador para Gatos", preco: 129.90, categoria: "gato", imagem: "./img/arranhadorParaGatos.jpg" },
    { id: 5, nome: "Coleira Antipulgas", preco: 45.90, categoria: "cachorro", imagem: "./img/coleiraAntipulgas.jpg" },
    { id: 6, nome: "Areia Sanitária", preco: 32.90, categoria: "gato", imagem: "./img/areiaSanitaria.jpg" },
    { id: 7, nome: "Shampoo para Pets", preco: 28.90, categoria: "all", imagem: "./img/shampooParaPets.jpg" },
    { id: 8, nome: "Osso de Borracha", preco: 19.90, categoria: "cachorro", imagem: "./img/ossodeBorracha.jpg" }
];

// ========== FUNÇÕES DE AUTENTICAÇÃO ==========
function getUsers() {
    return JSON.parse(localStorage.getItem('petsgo_users')) || [];
}

function saveUsers(users) {
    localStorage.setItem('petsgo_users', JSON.stringify(users));
}

function getCurrentUser() {
    return JSON.parse(localStorage.getItem('petsgo_current_user')) || null;
}

function setCurrentUser(user) {
    localStorage.setItem('petsgo_current_user', JSON.stringify(user));
}

function registerUser(nome, email, password, telefone, endereco) {
    const users = getUsers();
    
    // Verificar se usuário já existe
    if (users.find(user => user.email === email)) {
        return false;
    }
    
    // Criar novo usuário
    const newUser = {
        id: Date.now(),
        nome,
        email,
        telefone,
        endereco,
        password,
        dataCadastro: new Date().toISOString()
    };
    
    users.push(newUser);
    saveUsers(users);
    setCurrentUser(newUser);
    return true;
}

function loginUser(email, password) {
    const users = getUsers();
    const user = users.find(user => user.email === email && user.password === password);
    
    if (user) {
        setCurrentUser(user);
        return true;
    }
    
    return false;
}

function logoutUser() {
    localStorage.removeItem('petsgo_current_user');
    updateHeaderUserInfo();
    showNotification('Logout realizado com sucesso!');
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 1000);
}

function updateHeaderUserInfo() {
    const user = getCurrentUser();
    const loginLink = document.querySelector('a[href="login.html"]');
    
    if (loginLink) {
        // Remover botão de logout existente
        const existingLogoutBtn = document.querySelector('.logout-btn');
        if (existingLogoutBtn) {
            existingLogoutBtn.remove();
        }
        
        if (user) {
            loginLink.textContent = `Olá, ${user.nome.split(' ')[0]}`;
            
            // Adicionar opção de logout
            const logoutBtn = document.createElement('button');
            logoutBtn.className = 'logout-btn';
            logoutBtn.textContent = 'Sair';
            logoutBtn.addEventListener('click', logoutUser);
            
            loginLink.parentNode.appendChild(logoutBtn);
        } else {
            loginLink.textContent = 'Login/Cadastro';
        }
    }
}

// ========== FUNÇÕES DO CARRINHO ==========
function getCart() {
    return JSON.parse(localStorage.getItem('petsgo_cart')) || [];
}

function saveCart(cart) {
    localStorage.setItem('petsgo_cart', JSON.stringify(cart));
    updateCartCounter();
}

function addToCart(productId) {
    const cart = getCart();
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantidade += 1;
    } else {
        cart.push({
            id: productId,
            quantidade: 1
        });
    }
    
    saveCart(cart);
    showNotification('Produto adicionado ao carrinho!');
}

function updateCartQuantity(productId, change) {
    const cart = getCart();
    const item = cart.find(item => item.id === productId);
    
    if (item) {
        item.quantidade += change;
        
        if (item.quantidade <= 0) {
            removeFromCart(productId);
        } else {
            saveCart(cart);
        }
    }
    
    updateCartCounter();
}

function removeFromCart(productId) {
    const cart = getCart();
    const updatedCart = cart.filter(item => item.id !== productId);
    saveCart(updatedCart);
    updateCartCounter();
}

function clearCart() {
    localStorage.removeItem('petsgo_cart');
    updateCartCounter();
}

function calculateCartTotal() {
    const cart = getCart();
    let total = 0;
    
    cart.forEach(item => {
        const produto = produtos.find(p => p.id === item.id);
        if (produto) {
            total += produto.preco * item.quantidade;
        } else {
            console.warn('Produto não encontrado no carrinho:', item.id);
        }
    });
    
    return parseFloat(total.toFixed(2));
}

function updateCartCounter() {
    const cart = getCart();
    const totalItems = cart.reduce((sum, item) => sum + item.quantidade, 0);
    
    const cartLink = document.querySelector('a[href="carrinho.html"]');
    if (cartLink) {
        let counter = cartLink.querySelector('.cart-counter');
        if (!counter) {
            counter = document.createElement('span');
            counter.className = 'cart-counter';
            cartLink.appendChild(counter);
        }
        
        if (totalItems > 0) {
            counter.textContent = totalItems;
            counter.style.display = 'inline';
        } else {
            counter.style.display = 'none';
        }
    }
}

// ========== FUNÇÕES DE PEDIDOS ==========
function getOrders() {
    const user = getCurrentUser();
    if (!user) return [];
    
    const allOrders = JSON.parse(localStorage.getItem('petsgo_orders')) || [];
    return allOrders.filter(order => order.userId === user.id);
}

function saveOrder(pedido) {
    const user = getCurrentUser();
    if (!user) {
        console.error('Usuário não logado ao tentar salvar pedido');
        return false;
    }
    
    // Garantir que o pedido tenha userId
    pedido.userId = user.id;
    
    const allOrders = JSON.parse(localStorage.getItem('petsgo_orders')) || [];
    
    // Verificar se pedido com mesmo ID já existe (evitar duplicação)
    const existingOrderIndex = allOrders.findIndex(order => order.id === pedido.id);
    if (existingOrderIndex !== -1) {
        allOrders[existingOrderIndex] = pedido; // Atualizar
    } else {
        allOrders.push(pedido); // Adicionar novo
    }
    
    localStorage.setItem('petsgo_orders', JSON.stringify(allOrders));
    console.log('Pedido salvo com sucesso:', pedido.id);
    return true;
}

// ========== FUNÇÕES DE ENDEREÇO ==========


// MODIFIQUE esta função existente para melhor tratamento
function preencherFormularioEdicao(user) {
    if (!user) return;
    
    // Preencher dados básicos
    document.getElementById('cadastro-nome').value = user.nome || '';
    document.getElementById('cadastro-email').value = user.email || '';
    document.getElementById('cadastro-telefone').value = user.telefone || '';
    
    // Preencher endereço se existir
    if (user.endereco) {
        document.getElementById('cadastro-cep').value = user.endereco.cep || '';
        document.getElementById('cadastro-logradouro').value = user.endereco.logradouro || '';
        document.getElementById('cadastro-numero').value = user.endereco.numero || '';
        document.getElementById('cadastro-complemento').value = user.endereco.complemento || '';
        document.getElementById('cadastro-bairro').value = user.endereco.bairro || '';
        document.getElementById('cadastro-cidade').value = user.endereco.cidade || '';
        document.getElementById('cadastro-estado').value = user.endereco.estado || '';
    }
    
    // Alterar texto do botão para indicar edição
    const btnSubmit = document.querySelector('#cadastro-form button[type="submit"]');
    if (btnSubmit) {
        btnSubmit.textContent = 'Atualizar Cadastro';
        btnSubmit.setAttribute('data-edicao', 'true');
    }
}

function atualizarUsuario(userId, nome, email, telefone, endereco, novaSenha) {
    const users = getUsers();
    const userIndex = users.findIndex(user => user.id === userId);
    
    if (userIndex === -1) return false;
    
    // Atualizar dados
    users[userIndex].nome = nome;
    users[userIndex].email = email;
    users[userIndex].telefone = telefone;
    users[userIndex].endereco = endereco;
    
    // Se nova senha foi fornecida, atualizar
    if (novaSenha && novaSenha.length >= 6) {
        users[userIndex].password = novaSenha;
    }
    
    saveUsers(users);
    setCurrentUser(users[userIndex]);
    return true;
}

function formatarEnderecoParaDisplay(endereco) {
    if (!endereco) return '';
    
    const parts = [];
    if (endereco.logradouro && endereco.numero) {
        parts.push(`${endereco.logradouro}, ${endereco.numero}`);
    }
    if (endereco.complemento) {
        parts.push(endereco.complemento);
    }
    if (endereco.bairro) {
        parts.push(endereco.bairro);
    }
    if (endereco.cidade && endereco.estado) {
        parts.push(`${endereco.cidade}/${endereco.estado}`);
    }
    if (endereco.cep) {
        parts.push(`CEP: ${endereco.cep}`);
    }
    
    return parts.join(' - ');
}

// ========== FUNÇÃO DE NOTIFICAÇÃO ==========

function showNotification(message, type = 'success') {
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    
    notification.style.position = 'fixed';
    notification.style.top = '20px';
    notification.style.right = '20px';
    notification.style.padding = '15px 20px';
    notification.style.borderRadius = '5px';
    notification.style.color = 'white';
    notification.style.fontWeight = '600';
    notification.style.zIndex = '1000';
    notification.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
    notification.style.transform = 'translateX(100%)';
    notification.style.transition = 'transform 0.3s ease';
    
    if (type === 'success') {
        notification.style.backgroundColor = '#4CAF50';
    } else {
        notification.style.backgroundColor = '#f44336';
    }
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

// ========== INICIALIZAÇÃO DAS PÁGINAS ==========

document.addEventListener('DOMContentLoaded', function() {
    const path = window.location.pathname;
    const page = path.split("/").pop();
    
    if (page === 'index.html' || page === '' || page === 'petsgo/') {
        initHome();
    } else if (page === 'produtos.html') {
        initProdutos();
    } else if (page === 'carrinho.html') {
        initCarrinho();
    } else if (page === 'pedidos.html') {
        initPedidos();
    } else if (page === 'login.html') {
        initLogin();
    }
    
    updateHeaderUserInfo();
    updateCartCounter();
});

function initHome() {
    const carouselTrack = document.querySelector('.carousel-track');
    const slides = document.querySelectorAll('.carousel-slide');
    const prevBtn = document.querySelector('.carousel-btn.prev');
    const nextBtn = document.querySelector('.carousel-btn.next');
    
    let currentSlide = 0;
    const slideCount = slides.length;
    
    function updateCarousel() {
        carouselTrack.style.transform = `translateX(-${currentSlide * 100}%)`;
    }
    
    if (prevBtn && nextBtn) {
        prevBtn.addEventListener('click', () => {
            currentSlide = (currentSlide > 0) ? currentSlide - 1 : slideCount - 1;
            updateCarousel();
        });
        
        nextBtn.addEventListener('click', () => {
            currentSlide = (currentSlide < slideCount - 1) ? currentSlide + 1 : 0;
            updateCarousel();
        });
    }
    
    setInterval(() => {
        if (nextBtn) {
            currentSlide = (currentSlide < slideCount - 1) ? currentSlide + 1 : 0;
            updateCarousel();
        }
    }, 5000);
}

function initProdutos() {
    const productsGrid = document.getElementById('products-grid');
    const filterButtons = document.querySelectorAll('.filter-btn');
    
    function loadProducts(filter = 'all') {
        productsGrid.innerHTML = '';
        
        const filteredProducts = filter === 'all' 
            ? produtos 
            : produtos.filter(produto => produto.categoria === filter || produto.categoria === 'all');
        
        filteredProducts.forEach(produto => {
            const productCard = document.createElement('div');
            productCard.className = 'product-card';
            productCard.innerHTML = `
                <div class="product-image">
                    <img src="${produto.imagem}" alt="${produto.nome}" loading="lazy">
                </div>
                <div class="product-info">
                    <h3 class="product-name">${produto.nome}</h3>
                    <p class="product-price">R$ ${produto.preco.toFixed(2)}</p>
                    <button class="add-to-cart" data-id="${produto.id}">Adicionar ao Carrinho</button>
                </div>
            `;
            productsGrid.appendChild(productCard);
        });
        
        document.querySelectorAll('.add-to-cart').forEach(button => {
            button.addEventListener('click', function() {
                const productId = parseInt(this.getAttribute('data-id'));
                addToCart(productId);
            });
        });
    }
    
    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            filterButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            const filter = this.getAttribute('data-filter');
            loadProducts(filter);
        });
    });
    
    loadProducts();
}

function initCarrinho() {
    // ========== VARIÁVEIS DO CARRINHO ==========
    const emptyCart = document.getElementById('empty-cart');
    const cartContent = document.getElementById('cart-content');
    const cartItems = document.getElementById('cart-items');
    const finalizarPedidoBtn = document.getElementById('finalizar-pedido');

    // ========== VARIÁVEIS DO ENDEREÇO ==========
    const buscarCepCarrinhoBtn = document.getElementById('buscar-cep-carrinho');
    const cepCarrinhoInput = document.getElementById('cep-carrinho');
    const camposEndereco = document.getElementById('campos-endereco');
    const confirmarEnderecoBtn = document.getElementById('confirmar-endereco');
    const enderecoConfirmado = document.getElementById('endereco-confirmado');
    const enderecoDisplay = document.getElementById('endereco-display');
    const editarEnderecoBtn = document.getElementById('editar-endereco');
    const resultadoFreteDiv = document.getElementById('resultado-frete');

    // ========== FUNÇÃO PRINCIPAL DO CARRINHO ==========
    function loadCart() {
        const cart = getCart();
        
        console.log('Carregando carrinho, itens:', cart);
        
        if (cart.length === 0) {
            if (emptyCart) emptyCart.style.display = 'block';
            if (cartContent) cartContent.style.display = 'none';
            return;
        }
        
        if (emptyCart) emptyCart.style.display = 'none';
        if (cartContent) cartContent.style.display = 'block';
        
        if (cartItems) {
            cartItems.innerHTML = '';
            let subtotal = 0;
            
            cart.forEach(item => {
                const produto = produtos.find(p => p.id === item.id);
                if (!produto) return;
                
                const itemTotal = produto.preco * item.quantidade;
                subtotal += itemTotal;
                
                const cartItem = document.createElement('div');
                cartItem.className = 'cart-item';
                cartItem.innerHTML = `
                    <div class="cart-item-image">
                        <img src="${produto.imagem}" alt="${produto.nome}" onerror="this.src='https://via.placeholder.com/80x80/40E0D0/FFFFFF?text=Produto'">
                    </div>
                    <div class="cart-item-details">
                        <h3 class="cart-item-name">${produto.nome}</h3>
                        <p class="cart-item-price">R$ ${produto.preco.toFixed(2)}</p>
                    </div>
                    <div class="cart-item-controls">
                        <button class="quantity-btn minus" data-id="${produto.id}">-</button>
                        <span class="quantity">${item.quantidade}</span>
                        <button class="quantity-btn plus" data-id="${produto.id}">+</button>
                        <button class="remove-item" data-id="${produto.id}">×</button>
                    </div>
                `;
                cartItems.appendChild(cartItem);
            });
            
            // CALCULAR FRETE E TOTAL - CORRIGIDO
            const freteSalvo = parseFloat(localStorage.getItem('valor_frete') || '15.00');
            const total = subtotal + freteSalvo;
            
            // Atualizar display
            const subtotalEl = document.getElementById('subtotal');
            const freteEl = document.getElementById('frete');
            const totalEl = document.getElementById('total');
            
            if (subtotalEl) subtotalEl.textContent = `R$ ${subtotal.toFixed(2)}`;
            if (freteEl) freteEl.textContent = `R$ ${freteSalvo.toFixed(2)}`;
            if (totalEl) totalEl.textContent = `R$ ${total.toFixed(2)}`;
            
            // REATRIBUIR EVENT LISTENERS
            reassignCartEventListeners();
        }
    }

    // ========== FUNÇÃO PARA REATRIBUIR EVENT LISTENERS ==========
    function reassignCartEventListeners() {
        // Botões de quantidade
        document.querySelectorAll('.quantity-btn.minus').forEach(btn => {
            btn.addEventListener('click', function() {
                const productId = parseInt(this.getAttribute('data-id'));
                updateCartQuantity(productId, -1);
                loadCart(); // Recarrega o carrinho
            });
        });
        
        document.querySelectorAll('.quantity-btn.plus').forEach(btn => {
            btn.addEventListener('click', function() {
                const productId = parseInt(this.getAttribute('data-id'));
                updateCartQuantity(productId, 1);
                loadCart(); // Recarrega o carrinho
            });
        });
        
        // Botões de remover
        document.querySelectorAll('.remove-item').forEach(btn => {
            btn.addEventListener('click', function() {
                const productId = parseInt(this.getAttribute('data-id'));
                removeFromCart(productId);
                loadCart(); // Recarrega o carrinho
                showNotification('Produto removido do carrinho!');
            });
        });
    }

    // ========== FUNÇÃO PARA FINALIZAR PEDIDO ==========
    function finalizarPedido() {
        const cart = getCart();
        const user = getCurrentUser();
        const enderecoEntrega = localStorage.getItem('endereco_entrega');
        
        console.log('Finalizando pedido:', { cart, user, enderecoEntrega });
        
        if (cart.length === 0) {
            showNotification('Seu carrinho está vazio!', 'error');
            return;
        }
        
        if (!user) {
            showNotification('Você precisa estar logado para finalizar o pedido!', 'error');
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 2000);
            return;
        }

        // Verificação do endereço
        if (!enderecoEntrega) {
            showNotification('Por favor, informe o endereço de entrega!', 'error');
            // Rolar até a seção de endereço
            const shippingSection = document.querySelector('.shipping-info');
            if (shippingSection) {
                shippingSection.scrollIntoView({ 
                    behavior: 'smooth',
                    block: 'start'
                });
                
                // Destacar a seção
                shippingSection.style.animation = 'pulse 2s infinite';
                setTimeout(() => {
                    shippingSection.style.animation = '';
                }, 2000);
            }
            return;
        }
        
        const endereco = JSON.parse(enderecoEntrega);
        const frete = parseFloat(localStorage.getItem('valor_frete') || '15.00');
        const subtotal = calculateCartTotal();
        const total = subtotal + frete;
        
        const pedido = {
            id: 'PED' + Date.now(),
            data: new Date().toLocaleDateString('pt-BR'),
            hora: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
            status: 'Em preparo',
            itens: cart.map(item => {
                const produto = produtos.find(p => p.id === item.id);
                return {
                    ...item,
                    nome: produto ? produto.nome : 'Produto não encontrado',
                    preco: produto ? produto.preco : 0,
                    imagem: produto ? produto.imagem : ''
                };
            }),
            subtotal: subtotal,
            frete: frete,
            total: total,
            enderecoEntrega: endereco,
            userId: user.id
        };
        
        console.log('Salvando pedido:', pedido);
        
        saveOrder(pedido);
        clearCart();
        localStorage.removeItem('endereco_entrega');
        localStorage.removeItem('valor_frete');
        
        showNotification('Pedido realizado com sucesso!');
        setTimeout(() => {
            window.location.href = 'pedidos.html';
        }, 1500);
    }

    // ========== FUNÇÕES DE ENDEREÇO ==========
    
    // FUNÇÃO PARA BUSCAR CEP E PREENCHER ENDEREÇO
    async function buscarCEPcarrinho() {
        const cep = cepCarrinhoInput.value.trim().replace(/\D/g, '');
        
        if (!cep || cep.length !== 8) {
            showNotification('Por favor, digite um CEP válido', 'error');
            return;
        }

        try {
            buscarCepCarrinhoBtn.disabled = true;
            buscarCepCarrinhoBtn.innerHTML = 'Buscando...';

            const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
            const endereco = await response.json();

            if (endereco.erro) {
                throw new Error('CEP não encontrado');
            }

            // Preencher os campos de endereço
            document.getElementById('logradouro-carrinho').value = endereco.logradouro || '';
            document.getElementById('bairro-carrinho').value = endereco.bairro || '';
            document.getElementById('cidade-carrinho').value = endereco.localidade || '';
            document.getElementById('estado-carrinho').value = endereco.uf || '';

            // Mostrar os campos de endereço
            camposEndereco.style.display = 'block';

            // Focar no campo número
            document.getElementById('numero-carrinho').focus();

            showNotification('Endereço encontrado! Preencha o número.');

        } catch (error) {
            console.error('Erro ao buscar CEP:', error);
            showNotification('Erro ao buscar CEP. Tente novamente.', 'error');
        } finally {
            buscarCepCarrinhoBtn.disabled = false;
            buscarCepCarrinhoBtn.innerHTML = 'Buscar CEP';
        }
    }

    // FUNÇÃO PARA CONFIRMAR O ENDEREÇO
    function confirmarEndereco() {
        const logradouro = document.getElementById('logradouro-carrinho').value;
        const numero = document.getElementById('numero-carrinho').value;
        const complemento = document.getElementById('complemento-carrinho').value;
        const bairro = document.getElementById('bairro-carrinho').value;
        const cidade = document.getElementById('cidade-carrinho').value;
        const estado = document.getElementById('estado-carrinho').value;
        const cep = cepCarrinhoInput.value;

        if (!numero) {
            showNotification('Por favor, informe o número do endereço', 'error');
            return;
        }

        // Montar objeto de endereço
        const enderecoEntrega = {
            cep: cep,
            logradouro: logradouro,
            numero: numero,
            complemento: complemento,
            bairro: bairro,
            cidade: cidade,
            estado: estado
        };

        // Exibir endereço confirmado
        enderecoDisplay.innerHTML = `
            <p><strong>${logradouro}, ${numero}${complemento ? ' - ' + complemento : ''}</strong></p>
            <p>${bairro} - ${cidade}/${estado}</p>
            <p>CEP: ${cep}</p>
        `;

        // Esconder formulário e mostrar endereço confirmado
        camposEndereco.style.display = 'none';
        enderecoConfirmado.style.display = 'block';

        // Salvar endereço no localStorage
        localStorage.setItem('endereco_entrega', JSON.stringify(enderecoEntrega));

        // Calcular frete
        calcularFretePorCEP(cep.replace(/\D/g, ''));

        showNotification('Endereço confirmado com sucesso!');
    }

    // FUNÇÃO PARA EDITAR ENDEREÇO
    function editarEndereco() {
        enderecoConfirmado.style.display = 'none';
        camposEndereco.style.display = 'block';
        document.getElementById('numero-carrinho').focus();
    }

    // FUNÇÃO PARA CALCULAR FRETE
    async function calcularFretePorCEP(cep) {
        try {
            // Simulação de cálculo de frete
            await new Promise(resolve => setTimeout(resolve, 800));
            
            const cepsFreteGratis = ['01001000', '01311000', '20010000', '01311000'];
            const frete = cepsFreteGratis.includes(cep) ? 0 : 15.00;
            
            // Atualizar o frete no carrinho
            const subtotal = calculateCartTotal();
            const total = subtotal + frete;
            
            document.getElementById('frete').textContent = `R$ ${frete.toFixed(2)}`;
            document.getElementById('total').textContent = `R$ ${total.toFixed(2)}`;
            
            resultadoFreteDiv.innerHTML = `
                <div style="background: var(--primary-light); padding: 10px; border-radius: var(--border-radius);">
                    <p style="color: var(--primary-dark); font-weight: 600; margin: 0;">
                        ✅ Frete calculado: R$ ${frete.toFixed(2)} ${frete === 0 ? '(GRÁTIS!)' : ''}
                    </p>
                    <p style="margin: 5px 0 0 0; font-size: 0.9rem; color: var(--text-light);">
                        Previsão de entrega: 2-5 dias úteis
                    </p>
                </div>
            `;
            
            // Salvar frete no localStorage
            localStorage.setItem('valor_frete', frete.toString());
            
        } catch (error) {
            console.error('Erro ao calcular frete:', error);
            resultadoFreteDiv.innerHTML = `
                <p style="color: var(--secondary-color);">Erro ao calcular frete. Tente novamente.</p>
            `;
        }
    }

    // CARREGAR ENDEREÇO SALVO AO INICIAR
    function carregarEnderecoSalvo() {
        const enderecoSalvo = localStorage.getItem('endereco_entrega');
        const freteSalvo = localStorage.getItem('valor_frete');
        
        if (enderecoSalvo) {
            const endereco = JSON.parse(enderecoSalvo);
            
            // Preencher campos
            cepCarrinhoInput.value = endereco.cep;
            document.getElementById('logradouro-carrinho').value = endereco.logradouro;
            document.getElementById('numero-carrinho').value = endereco.numero;
            document.getElementById('complemento-carrinho').value = endereco.complemento || '';
            document.getElementById('bairro-carrinho').value = endereco.bairro;
            document.getElementById('cidade-carrinho').value = endereco.cidade;
            document.getElementById('estado-carrinho').value = endereco.estado;
            
            // Mostrar endereço confirmado
            enderecoDisplay.innerHTML = `
                <p><strong>${endereco.logradouro}, ${endereco.numero}${endereco.complemento ? ' - ' + endereco.complemento : ''}</strong></p>
                <p>${endereco.bairro} - ${endereco.cidade}/${endereco.estado}</p>
                <p>CEP: ${endereco.cep}</p>
            `;
            
            enderecoConfirmado.style.display = 'block';
            
            // Calcular frete se existir
            if (freteSalvo) {
                const frete = parseFloat(freteSalvo);
                const subtotal = calculateCartTotal();
                const total = subtotal + frete;
                
                document.getElementById('frete').textContent = `R$ ${frete.toFixed(2)}`;
                document.getElementById('total').textContent = `R$ ${total.toFixed(2)}`;
                
                resultadoFreteDiv.innerHTML = `
                    <div style="background: var(--primary-light); padding: 10px; border-radius: var(--border-radius);">
                        <p style="color: var(--primary-dark); font-weight: 600; margin: 0;">
                            ✅ Frete: R$ ${frete.toFixed(2)} ${frete === 0 ? '(GRÁTIS!)' : ''}
                        </p>
                    </div>
                `;
            }
        }
    }

    // ========== EVENT LISTENERS ==========

    // Event listeners do endereço
    if (buscarCepCarrinhoBtn) {
        buscarCepCarrinhoBtn.addEventListener('click', buscarCEPcarrinho);
    }

    if (confirmarEnderecoBtn) {
        confirmarEnderecoBtn.addEventListener('click', confirmarEndereco);
    }

    if (editarEnderecoBtn) {
        editarEnderecoBtn.addEventListener('click', editarEndereco);
    }

    // Event listener do finalizar pedido
    if (finalizarPedidoBtn) {
        finalizarPedidoBtn.addEventListener('click', finalizarPedido);
    }

    // Formatar CEP automaticamente
    if (cepCarrinhoInput) {
        cepCarrinhoInput.addEventListener('input', function(e) {
            let value = e.target.value.replace(/\D/g, '');
            if (value.length > 5) {
                value = value.substring(0, 5) + '-' + value.substring(5, 8);
            }
            e.target.value = value;
        });

        // Buscar CEP automaticamente quando digitar 8 números
        cepCarrinhoInput.addEventListener('blur', function() {
            const cep = this.value.replace(/\D/g, '');
            if (cep.length === 8) {
                buscarCEPcarrinho();
            }
        });
    }

    // Event listener do botão alterar endereço
    const alterarEnderecoBtn = document.getElementById('alterar-endereco');
    if (alterarEnderecoBtn) {
        alterarEnderecoBtn.addEventListener('click', function() {
            const user = getCurrentUser();
            if (user) {
                window.location.href = 'login.html?edicao=true';
            } else {
                window.location.href = 'login.html';
            }
        });
    }

    // ========== INICIALIZAÇÃO ==========
    
    // Carregar carrinho primeiro
    loadCart();
    
    // Depois carregar endereço
    carregarEnderecoSalvo();
    
    // Atualizar contador
    updateCartCounter();

    console.log('Carrinho inicializado com sucesso');
}

function initPedidos() {
    const loginRequired = document.getElementById('login-required');
    const ordersContent = document.getElementById('orders-content');
    const ordersList = document.getElementById('orders-list');
    
    function loadOrders() {
        const user = getCurrentUser();
        
        if (!user) {
            if (loginRequired) loginRequired.style.display = 'block';
            if (ordersContent) ordersContent.style.display = 'none';
            return;
        }
        
        if (loginRequired) loginRequired.style.display = 'none';
        if (ordersContent) ordersContent.style.display = 'block';
        
        const orders = getOrders();
        
        if (!ordersList) return;
        
        if (orders.length === 0) {
            ordersList.innerHTML = '<p>Nenhum pedido encontrado.</p>';
            return;
        }
        
        ordersList.innerHTML = '';
        
        orders.forEach(pedido => {
            const orderCard = document.createElement('div');
            orderCard.className = 'order-card';
            
            let statusClass = '';
            switch(pedido.status) {
                case 'Em preparo':
                    statusClass = 'status-preparo';
                    break;
                case 'Enviado':
                    statusClass = 'status-enviado';
                    break;
                case 'Entregue':
                    statusClass = 'status-entregue';
                    break;
            }
            
            orderCard.innerHTML = `
                <div class="order-header">
                    <div>
                        <span class="order-number">Pedido #${pedido.id}</span>
                        <span class="order-date">${pedido.data}</span>
                    </div>
                    <span class="order-status ${statusClass}">${pedido.status}</span>
                </div>
                
                ${pedido.enderecoEntrega ? `
                <div class="order-address">
                    <h4>Endereço de Entrega</h4>
                    <p>${formatarEnderecoParaDisplay(pedido.enderecoEntrega)}</p>
                </div>
                ` : ''}
                
                <div class="order-items">
                    ${pedido.itens.map(item => `
                        <div class="order-item">
                            <span>${item.quantidade}x ${item.nome}</span>
                            <span>R$ ${(item.preco * item.quantidade).toFixed(2)}</span>
                        </div>
                    `).join('')}
                </div>
                <div class="order-total">
                    <div class="order-item">
                        <strong>Total</strong>
                        <strong>R$ ${pedido.total.toFixed(2)}</strong>
                    </div>
                </div>
            `;
            
            ordersList.appendChild(orderCard);
        });
    }
    
    loadOrders();
}

function initLogin() {
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    const loginForm = document.getElementById('login-form');
    const cadastroForm = document.getElementById('cadastro-form');
    const switchToCadastro = document.querySelector('.switch-to-cadastro');
    const switchToLogin = document.querySelector('.switch-to-login');
    const buscarCepBtn = document.getElementById('buscar-cep');
    
    const urlParams = new URLSearchParams(window.location.search);
    const isEdicao = urlParams.get('edicao') === 'true';
    
    if (isEdicao) {
        const user = getCurrentUser();
        if (user) {
            preencherFormularioEdicao(user);
            // Mudar para aba de cadastro automaticamente
            const cadastroTab = document.querySelector('[data-tab="cadastro"]');
            if (cadastroTab) {
                cadastroTab.click();
            }
        }
    }
    
    // Trocar entre abas
    tabBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const tab = this.getAttribute('data-tab');
            
            tabBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            tabContents.forEach(content => {
                content.classList.remove('active');
                if (content.id === tab) {
                    content.classList.add('active');
                }
            });
        });
    });
    
    // Links para trocar entre login e cadastro
    if (switchToCadastro) {
        switchToCadastro.addEventListener('click', function(e) {
            e.preventDefault();
            document.querySelector('[data-tab="cadastro"]').click();
        });
    }
    
    if (switchToLogin) {
        switchToLogin.addEventListener('click', function(e) {
            e.preventDefault();
            document.querySelector('[data-tab="login"]').click();
        });
    }
    
    // Buscar CEP
    if (buscarCepBtn) {
        buscarCepBtn.addEventListener('click', async function() {
            const cepInput = document.getElementById('cadastro-cep');
            const cep = cepInput.value.trim();
            
            if (!cep) {
                showNotification('Por favor, digite um CEP', 'error');
                return;
            }
            
            try {
                this.disabled = true;
                this.innerHTML = 'Buscando...';
                
                const endereco = await cepService.buscarCEP(cep);
                
                document.getElementById('cadastro-logradouro').value = endereco.logradouro || '';
                document.getElementById('cadastro-bairro').value = endereco.bairro || '';
                document.getElementById('cadastro-cidade').value = endereco.cidade || '';
                document.getElementById('cadastro-estado').value = endereco.estado || '';
                
                document.getElementById('cadastro-numero').focus();
                
                showNotification('Endereço encontrado!');
            } catch (error) {
                showNotification(error.message, 'error');
            } finally {
                this.disabled = false;
                this.textContent = 'Buscar CEP';
            }
        });
    }
    
    // Formatar CEP automaticamente
    const cepInput = document.getElementById('cadastro-cep');
    if (cepInput) {
        cepInput.addEventListener('input', function(e) {
            let value = e.target.value.replace(/\D/g, '');
            if (value.length > 5) {
                value = value.substring(0, 5) + '-' + value.substring(5, 8);
            }
            e.target.value = value;
        });
    }
    
    // Login
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const email = document.getElementById('login-email').value;
            const password = document.getElementById('login-password').value;
            
            if (loginUser(email, password)) {
                showNotification('Login realizado com sucesso!');
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 1500);
            } else {
                showNotification('E-mail ou senha incorretos!', 'error');
            }
        });
    }
    
    // Cadastro
    if (cadastroForm) {
        cadastroForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const nome = document.getElementById('cadastro-nome').value;
            const email = document.getElementById('cadastro-email').value;
            const telefone = document.getElementById('cadastro-telefone').value;
            const password = document.getElementById('cadastro-password').value;
            const confirmPassword = document.getElementById('cadastro-confirm').value;
            
            // Campos de endereço
            const cep = document.getElementById('cadastro-cep').value;
            const logradouro = document.getElementById('cadastro-logradouro').value;
            const numero = document.getElementById('cadastro-numero').value;
            const complemento = document.getElementById('cadastro-complemento').value;
            const bairro = document.getElementById('cadastro-bairro').value;
            const cidade = document.getElementById('cadastro-cidade').value;
            const estado = document.getElementById('cadastro-estado').value;
            
            const endereco = {
                cep,
                logradouro,
                numero,
                complemento,
                bairro,
                cidade,
                estado
            };
            
            const btnSubmit = this.querySelector('button[type="submit"]');
            const isEdicao = btnSubmit.getAttribute('data-edicao') === 'true';
            const currentUser = getCurrentUser();
            
            if (isEdicao && currentUser) {
                // Modo edição - atualizar usuário existente
                if (atualizarUsuario(currentUser.id, nome, email, telefone, endereco, password)) {
                    showNotification('Cadastro atualizado com sucesso!');
                    setTimeout(() => {
                        window.location.href = 'carrinho.html'; // Voltar para o carrinho
                    }, 1500);
                } else {
                    showNotification('Erro ao atualizar cadastro!', 'error');
                }
            } else {
                // Modo cadastro normal - criar novo usuário
                if (password !== confirmPassword) {
                    showNotification('As senhas não coincidem!', 'error');
                    return;
                }
                
                if (password.length < 6) {
                    showNotification('A senha deve ter pelo menos 6 caracteres!', 'error');
                    return;
                }
                
                if (registerUser(nome, email, password, telefone, endereco)) {
                    showNotification('Cadastro realizado com sucesso!');
                    setTimeout(() => {
                        window.location.href = 'index.html';
                    }, 1500);
                } else {
                    showNotification('Este e-mail já está cadastrado!', 'error');
                }
            }
        });
    }
}