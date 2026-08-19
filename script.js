//Elementos da Interface

const inputEndpoint = document.getElementById('endpoint');
const inputDeployment = document.getElementById('deployment');
const inputApiKey = document.getElementById('apiKey');

const btnSalvar = document.getElementById('btnSalvar');
const statusConfig = document.getElementById('statusConfig');

const formChat = document.getElementById('formChat');
const campoMensagem = document.getElementById('campoMensagem');
const listaMensagens = document.getElementById('mensagens');

//Configuração da API

let config = {
    endpoint: '',
    deployment: '',
    apiKey: ''
};

//Instruções do CineIA

const instrucoesCineIA = 'Você é o CineIA, um assistente especializado em recomendar' +
'filmes e séries. Seja breve simpático e objetivo.' +
'Sempre sugira pelo menos um título concreti.' +
'Explique em uma frase por que a recomendação combina com o pedido' +
'Considere gênero, clima, estilo e referências mencionadas pelo usuário.';


//Histórico de conversa

let historico = [];

//Passo 1 - Salvar configuração

btnSalvar.addEventListener('click', () =>{
//Remove espaços desnecessários
config.endpoint = inputEndpoint.value.trim();
config.deployment = inputDeployment.value.trim();
config.apiKey = inputApiKey.value.trim();

//Verificar se os três campos foram preenchidos
if (!config.endpoint || !config.deployment || !config.apiKey){
    statusConfig.textContent = 'Preencha o Endpoint, o Deployment e a API Key.';
    return;
}

//Verifica se o endpoint possui o formato esperado
if(!config.endpoint.includes('/openai/v1/responses')){
    statusConfig.textContent = 'O endpoint deve terminar com /openai/v1/responses.';

    return
}

statusConfig.textContent = 'Configuração salva ✅';
});

//Passo 2 - Enviar mensagem

formChat.addEventListener('submit',async(evento) =>{
    
    //Impedir que a página seja recarregada
    evento.preeventDefault();

    //Pega o texto digitado pelo usuario
    const texto = campoMensagem.value.trim();

    //Não envia mensagens vazias
    if(!texto){
        return;
    }
    
//Verifica se a configuração foi realizada
if(!config.endpoint || !config.deployment || !config.apiKey){
    adicionarMensagemNaTela(
        'bot',
        'Configure o Endpoint, o Deployment e a API Key antes de conversa.'
    );
    return;
}

//Mostrar a mensagem do usuario na tela
adicionarMensagemNaTela('user', texto);

//Limpar o campo texto 
campoMensagem.value = '';

//Adicionar a mensagem ao histórico
historico.push({
    role:'user',
    content:texto
})
//Mostra mensagem temporária enquanto aguarda a Azure
const carregando = adicionarMensagemNaTela(
    'bot',
    'Pensando...'
    

    )
//Desabilita o botão enquanto aguarda resposta
const botaoEnviar = formChat.querySelector('button["type=submit"]');

if(botaoEnviar){
    botaoEnviar.disabled = true;
}

try{
    //Chama o Azure OpenAI
    const resposta = await perguntarParaAzure();

    //Substituir "Pensando..." pela resposta
    carregando.textContent = resposta;

    //Só adiciona ao histórico se recebemos uma resposta válida
    if(resposta && !resposta.startsWith('Ocorreu um erro')){

        historico.push({
            role: 'assistant',
            content: resposta
        })
    }
} catch (erro){
    console.error('Erro no Chat', erro);
    carregando.textContent = 'Não foi possivel obter uma resposta da Azure'
}finally{
    //Reativa o botão
    if(botaoEnviar){
        botaoEnviar.disabled = false;
    }
    //Devolve o foco para o campo de mensagem
    campoMensagem.focuc();
}
});

//Função Principal - Azure OpenAI responses API
async function perguntarParaAzure(){
    //Verifica a configuração
    if (!config.endpoint || !config.deployment || !config.apiKey){
        return(
            'Configure o Endpoint, o Deployment e a API Key antes de conversar.'
        );
    }

    //Endpoint
    const url = config.endpoint.replace(/\/+$/, '');

    //Corpo da Requisição

    const corpo = {
        model: config.deployment,
        instructions: instrucoesCineIA,
        input:historico
    };
}


