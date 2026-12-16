const formCadastro = document.getElementById("formCadastro");

// URL da API
const API_URL = "http://localhost:3000";

// CADASTRO
if (formCadastro) {
    formCadastro.addEventListener("submit", async function(evento) {
        evento.preventDefault();

        const nome = document.getElementById("nomeCadastro").value;
        const email = document.getElementById("emailCadastro").value;
        const senha = document.getElementById("senhaCadastro").value;
        const confirmarSenha = document.getElementById("confirmarSenhaCadastro").value;
        const mensagem = document.getElementById("mensagemCadastro");

        mensagem.textContent = "";

        // Validação dos campos
        if (!nome || !email || !senha || !confirmarSenha) {
            mensagem.textContent = "Preencha todos os campos";
            return;
        }

        // Validação das senhas
        if (senha !== confirmarSenha) {
            mensagem.textContent = "As senhas não são iguais";
            return;
        }

        try {
            const resposta = await fetch(`${API_URL}/cadastro`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ nome, email, senha })
            });

            const dados = await resposta.json();

            mensagem.textContent = dados.mensagem || dados.erro;

            if (resposta.ok) {
                formCadastro.reset();
            }

        } catch (erro) {
            console.error(erro);
            mensagem.textContent = "Erro ao conectar com o servidor!";
        }
    });
}

// LOGIN
const formLogin = document.getElementById("formLogin");

if (formLogin) {
    formLogin.addEventListener("submit", async function(event) {
        event.preventDefault();

        const email = document.getElementById("emailLogin").value;
        const senha = document.getElementById("senhaLogin").value;
        const mensagem = document.getElementById("mensagemLogin");

        mensagem.textContent = "";

        // Validação dos campos
        if (!email || !senha) {
            mensagem.textContent = "Preencha e-mail e senha";
            return;
        }

        try {
            const resposta = await fetch(`${API_URL}/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "include",
                body: JSON.stringify({ email, senha })
            });

            const dados = await resposta.json();

            mensagem.textContent = dados.mensagem || dados.erro;

            // Redireciona após o login
            if (resposta.ok) {
                window.location.href = "../home.html";
            }

        } catch (erro) {
            console.error(erro);
            mensagem.textContent = "Erro ao conectar com o servidor";
        }
    });
}