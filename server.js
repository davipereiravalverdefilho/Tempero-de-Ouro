    // 1 - Importa o Express - ele CRIA e GERENCIA o nosso SERVIDOR
    const express = require("express");

    // 2 - Importa o CORS - permite que o navegador "converse com o servidor"
    const cors = require("cors");

    // 3 - Importa a conexão com o banco de dados
    const db = require("./db.JS");

    // 4 - Impoorta o session que permite gerenciar sessões de usuário
    const session = require("express-session");

    // 5 - Importa o bcrypt para criptografar e comparar/descriptografar senhas
    const bcrypt = require("bcryptjs");

    // 6 - Cria o SERVIDOR  (como ligar um PC)
    const app = express();

    // 7 - Cria uma lista de instâncias de conexões com FRONT-END
    const listOrigins = [
        "http://localhost:5500", //Ambiente local LiveServer
        "http://127.0.0.1:5500", //Ambiente local LiveServer
        "http://localhost:5501", //Ambiente local LiveServer
        "https://davipereiravalverdefilho.github.io" // Dominio do FRONT-END em produção
    ]

    // 8 - Ativa o CORS  - libera a comunicação entre front-end e back-end
    app.use(cors({
        origin: listOrigins, // Só aceita requisições dessas origens
        credentials: true,// Permite enviar cookies
        methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"], // Métodos HTTP permitidos no site
        allowedHeaders: ["Content-Type","Authorization"] // Cabeçalhos aceitos
    }));

    // 9 - Ativa o leitor de JSON 
    //   - permite entender os dados recebidos sem isso, o servidor não consegue ler o que o form envia
    app.use(express.json());

    // 10 - Configuração de Sessão (do navegador)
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

    // 11 - Configura a sessão do Servidor
    app.use(session(sessionConfig));

    // 10 - Define a rota do tipo POST "/contato"
    // Quando o form enviar dados para /contato, 
    // essa função executa 
    // Recebe e salva os dados do formulário
    app.post("/contato", async (req,res) => {
        try{
            const {nome,email,mensagem} = req.body;
            // Valida os campos e evita textos apenas com espaços
            if(typeof nome !== "string" || typeof email !== "string" ||
            typeof mensagem !== "string" || !nome.trim() ||
            !email.trim() || !mensagem.trim()){
                return res.status(400).json({erro: "Preencha todos os campos!"});
            }
            // Insere os dados no banco de dados
            await db.execute(
                "INSERT INTO tb_contatos(nome,email,mensagem) VALUES(?,?,?)",
                [nome,email,mensagem]
            );
            res.status(201).json({mensagem: "Mensagem enviada com sucesso!"});
        } catch(erro){
            console.error(erro);
            res.status(500).json({erro: "Erro ao enviar mensagem!"});
        }
    });
        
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
        const [rows] = await db.execute("SELECT id FROM tb_usuarios WHERE email = ?", [email]);
        // busca se o email existe no banco e retorna o id

        if(rows.length > 0){
            return res.status(409).json({erro:"Email já cadastrado"})
        }

        // Criptografa a senmha e guarda dentro da variável
        const senhaHash = await bcrypt.hash(senha, 10); // gera o hash da senha com custo 10(mais seguro)

        await db.execute("INSERT INTO tb_usuarios(nome,email,senha) VALUES(?,?,?)", [nome,email,senhaHash]);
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
    app.post("/login",async (req,res) => {
        try {
            const email = req.body.email;
            const senha = req.body.senha;

            if(!email || !senha){
                return res.status(400).json({mensagem: "Preencha todos os campos"})
            }

            // Cria uma array[rows] e guardo dentro o resultado do SELECT
            const [rows] = await db.execute("SELECT id,nome,email,senha FROM tb_usuarios WHERE email = ?", [email])
            // Busca se o email existe no banco e retorna id

            // Retorna 401 se não achar usuário com esse email
            if(rows.length ===0){
                return res.status(401).json({erro: "Usuário não encontrado"})
            }

            const usuario = rows[0]; // Pega o primeiro(e único) resultado da consulta SQL

            // Descriptografa a senha e guarda dentro de uma variável
            const senhaCorreta = await bcrypt.compare(senha, usuario.senha)
            // Compara a senha digitada no form com a senhaHash salva no banco (true/false)

            if(!senhaCorreta){
                // senhaHash for diferente da senha digitada = false
                return res.status(401).json({erro: "Senha inválida!"})
            }
            // Verifica se existe uma sessão ativa
            app.get("/me", (req,res) => {
                if(!req.session.usuario){
                    return res.status(401).json({logado: false});
                }
                res.json({
                    logado: true,
                    usuario: req.session.usuario
                });
            });
            res.status(200).json({mensagem: "Login realizado com sucesso!"})
            // status 200 => sucesso

        } catch(erro){
        console.error(erro); // Aparece no terminal
        res.status(500).json({erro: "Erro ao fazer login"})
        }
    })  

        // 9 - Inicia o servidor na porta 3000
        // Depois disso, o servidor fica "ouvindo" por novas mensagens
        app.listen(3000, ()=>{
            console.log("Servidor rodando em http://localhost:3000");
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