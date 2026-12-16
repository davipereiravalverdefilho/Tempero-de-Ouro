// Captura o formulário da página de contato
const formContato = document.getElementById("formContato");

// URL do servidor
const API_URL = "http://localhost:3000";

// Verifica se o formulário existe
if (formContato) {

    formContato.addEventListener("submit", async function(evento) {

        // Impede que a página seja recarregada
        evento.preventDefault();

        // Captura os valores dos campos
        const nome = document.getElementById("nome").value.trim();
        const email = document.getElementById("email").value.trim();
        const assunto = document.getElementById("assunto").value;
        const mensagem = document.getElementById("mensagem").value.trim();

        console.log(nome,email,assunto,mensagem);

        // Validação dos campos
        if (!nome || !email || !assunto || !mensagem) {
            alert("Preencha todos os campos!");
            return;
        }

        try {

            // Envia os dados para o servidor
            const resposta = await fetch(`${API_URL}/contato`, {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    nome,
                    email,
                    assunto,
                    mensagem
                })
            });

            // Converte a resposta do servidor para JSON
            const dados = await resposta.json();

            // Verifica se ocorreu algum erro
            if (!resposta.ok) {
                throw new Error(dados.erro || "Erro ao enviar mensagem!");
            }

            // Exibe mensagem de sucesso
            alert(dados.mensagem);

            // Limpa os campos do formulário
            formContato.reset();

        } catch (erro) {

            // Exibe o erro caso a requisição falhe
            console.error("Erro:", erro);

            alert(erro.message || "Não foi possível conectar ao servidor!");

        }

    });

}