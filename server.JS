    // Importa o Express - ele CRIA e GERENCIA o nosso SERVIDOR
    const express = require("express");

    // Importa o CORS - permite que o navegador "converse com o servidor"
    const cors = require("cors");

    // Importa a conexão com o banco de dados
    const db = require("./db.JS");

    // Impoorta o session que permite gerenciar sessões de usuário
    const session = require("express-session");

    // Importa o bcrypt para criptografar e comparar/descriptografar senhas
    const bcrypt = require("bcryptjs");

    // Cria o SERVIDOR  (como ligar um PC)
    const app = express();

    // Cria uma lista de instâncias de conexões com FRONT-END
    const listOrigins = [
        "http://localhost:5500", //Ambiente local LiveServer
        "http://127.0.0.1:5500", //Ambiente local LiveServer
        "http://localhost:5501", //Ambiente local LiveServer
        "https://davipereiravalverdefilho.github.io" // Dominio do FRONT-END em produção
    ]

    // Ativa o CORS  - libera a comunicação entre front-end e back-end
    app.use(cors({
        origin: listOrigins, // Só aceita requisições dessas origens
        credentials: true,// Permite enviar cookies
        methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"], // Métodos HTTP permitidos no site
        allowedHeaders: ["Content-Type","Authorization"] // Cabeçalhos aceitos
    }));

    // Ativa o leitor de JSON 
    // permite entender os dados recebidos sem isso, o servidor não consegue ler o que o form envia
    app.use(express.json());

    // Configuração de Sessão (do navegador)
    const sessionConfig = {
        secret: process.env.SESSION_SECRET, // Chave secreta que protege sua sessão
        resave: false, // Não salva a sessão se não houver alterações
        name: "edutech.sid", //Nome personalizado do cookie de sessão
        saveUninitialized: false, // Não cria sessão para usuários não logados
        cookie: {
            httpOnly: true, // Bloqueia o acesso via JavaScript
            maxAge: 1000 * 60 * 60 //sessão expira em 1hora
        }
    }

    // Configura a sessão do Servidor
    app.use(session(sessionConfig));

    // Quando o form enviar dados para /contato, 
    app.post("/contato", async (req, res) => {

        try {

            const { nome, email, assunto, mensagem } = req.body;

            if (
                typeof nome !== "string" ||
                typeof email !== "string" ||
                typeof assunto !== "string" ||
                typeof mensagem !== "string" ||
                !nome.trim() ||
                !email.trim() ||
                !assunto.trim() ||
                !mensagem.trim()
            ) {
                return res.status(400).json({
                    erro: "Preencha todos os campos!"
                });
            }

            await db.execute(
                "INSERT INTO tb_contatos(nome,email,assunto,mensagem) VALUES(?,?,?,?)",
                [nome, email, assunto, mensagem]
            );

            res.status(201).json({
                mensagem: "Mensagem enviada com sucesso!"
            });

        } catch (erro) {

            console.error(erro);

            res.status(500).json({
                erro: "Erro ao enviar mensagem!"
            });

        }

    });
    
    // Define a rota POST "/Cadastro"   
    app.post("/cadastro",async (req,res) => {
        try{
            //const nome = req.body.nome
            //const email = req.body.email
            //const senha = req.body.senha

            const {nome,email,senha} =req.body

            if(!nome || !email || !senha){
                return res.status(400).json({erro:"Preencha todos os campos"})
        }

        // Crio uma array[rows] e guardo dentro o resultado do select       
        const [rows] = await db.execute("SELECT id FROM tb_cliente WHERE email = ?", [email]);
        // busca se o email existe no banco e retorna o id

        if(rows.length > 0){
            return res.status(409).json({erro:"Email já cadastrado"})
        }

        // Criptografa a senmha e guarda dentro da variável
        const senhaHash = await bcrypt.hash(senha, 10); // gera o hash da senha com custo 10(mais seguro)

        await db.execute("INSERT INTO tb_cliente(nome,email,senha) VALUES(?,?,?)", [nome,email,senhaHash]);
        // Substitui os "?" pelos valores reais vindos do form

        res.status(201).json({mensagem:"Usuário cadastrado com sucesso!"});
        // Retorna 201 (criado com sucesso)

        } catch(erro){
            // Retorna 500 se o servidor não conseguir cadastrar
            console.error(erro); // Aparece no terminal para o DEV
            res.status(500).json({erro:"Erro a ocadastrar usuário!"})
        }
    })    
    
    // Define a rota POST "/Login"
    // Aponta para login.html
    app.post("/login", async (req, res) => {

        try {

            const { email, senha } = req.body;

            // VALIDAÇÃO DOS CAMPOS

            if (!email || !senha) {
                return res.status(400).json({
                    erro: "Preencha todos os campos!"
                });
            }

            // BUSCA O USUÁRIO NO BANCO

            const [rows] = await db.execute(
                "SELECT id, nome, email, senha FROM tb_cliente WHERE email = ?",
                [email]
            );

            if (rows.length === 0) {
                return res.status(401).json({
                    erro: "Usuário não encontrado!"
                });
            }

            const usuario = rows[0];

            // COMPARA A SENHA

            const senhaCorreta = await bcrypt.compare(
                senha,
                usuario.senha
            );

            if (!senhaCorreta) {
                return res.status(401).json({
                    erro: "Senha inválida!"
                });
            }

            // CRIA A SESSÃO DO USUÁRIO

            req.session.usuario = {
                id: usuario.id,
                nome: usuario.nome,
                email: usuario.email
            };

            // RETORNA SUCESSO

            res.status(200).json({
                mensagem: "Login realizado com sucesso!",
                usuario: req.session.usuario
            });

        } catch (erro) {

            console.error(erro);

            res.status(500).json({
                erro: "Erro ao fazer login!"
            });

        }

    }); 

        // 9 - Inicia o servidor na porta 3000
        // Depois disso, o servidor fica "ouvindo" por novas mensagens

    app.post("/logout", (req, res) => {

        req.session.destroy((erro) => {

            if (erro) {

                return res.status(500).json({
                    erro: "Erro ao encerrar sessão!"
                });

            }

            res.clearCookie("edutech.sid");

            res.json({
                mensagem: "Logout realizado com sucesso!"
            });

        });

    });
 
        app.post("/logout", (req,res) => {
            req.session.destroy((erro) => {
                if(erro){
                    return res.status(500).json({erro: "Erro ao encerrar sessão!"});
                }
                res.clearCookie("edutech.sid");
                res.json({mensagem: "Logout realizado"});
            });
        });

        app.listen(3000, ()=>{
            console.log("Servidor rodando em http://localhost:3000");
        });