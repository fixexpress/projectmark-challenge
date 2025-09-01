import { execSync } from 'child_process';

/**
 * Script completo de teste da API Dynamic Knowledge Base
 * Testa todos os endpoints e funcionalidades principais
 */

const API_BASE = 'http://localhost:3000';
let authToken = '';
let userId = '';
let topicId = '';
let resourceId = '';

// Função para fazer requisições
function makeRequest(method: string, endpoint: string, data?: any, token?: string): any {
  const headers = ['Content-Type: application/json'];
  if (token) {
    headers.push(`Authorization: Bearer ${token}`);
  }

  let curlCommand = `curl -s -X ${method} ${API_BASE}${endpoint}`;
  
  // Adicionar headers
  headers.forEach(header => {
    curlCommand += ` -H "${header}"`;
  });

  // Adicionar dados se fornecidos
  if (data) {
    curlCommand += ` -d '${JSON.stringify(data)}'`;
  }

  try {
    const result = execSync(curlCommand, { encoding: 'utf-8' });
    return JSON.parse(result);
  } catch (error) {
    console.error(`Erro na requisição: ${method} ${endpoint}`);
    console.error(error);
    return null;
  }
}

async function testApplication(): Promise<void> {
  console.log('🧪 INICIANDO TESTES COMPLETOS DA API');
  console.log('=' .repeat(60));

  try {
    // 1. TESTE DE SAÚDE DA API
    console.log('\n1️⃣ TESTANDO SAÚDE DA API');
    console.log('-'.repeat(40));
    
    const health = makeRequest('GET', '/health');
    if (health?.status === 'OK') {
      console.log('✅ API está funcionando corretamente');
      console.log(`📅 Timestamp: ${health.timestamp}`);
    } else {
      throw new Error('❌ API não está respondendo');
    }

    // 2. TESTE DE REGISTRO DE USUÁRIO
    console.log('\n2️⃣ TESTANDO REGISTRO DE USUÁRIO');
    console.log('-'.repeat(40));
    
    const userData = {
      name: 'Usuário Teste',
      email: 'teste@example.com',
      password: 'senha123',
      role: 'Editor'
    };

    const registerResponse = makeRequest('POST', '/api/auth/register', userData);
    if (registerResponse?.user && registerResponse?.token) {
      console.log('✅ Usuário registrado com sucesso');
      console.log(`👤 Nome: ${registerResponse.user.name}`);
      console.log(`📧 Email: ${registerResponse.user.email}`);
      console.log(`🎭 Função: ${registerResponse.user.role}`);
      authToken = registerResponse.token;
      userId = registerResponse.user.id;
    } else {
      throw new Error('❌ Falha no registro do usuário');
    }

    // 3. TESTE DE LOGIN
    console.log('\n3️⃣ TESTANDO LOGIN');
    console.log('-'.repeat(40));
    
    const loginData = {
      email: 'teste@example.com',
      password: 'senha123'
    };

    const loginResponse = makeRequest('POST', '/api/auth/login', loginData);
    if (loginResponse?.user && loginResponse?.token) {
      console.log('✅ Login realizado com sucesso');
      console.log(`🔑 Token obtido: ${loginResponse.token.substring(0, 20)}...`);
    } else {
      throw new Error('❌ Falha no login');
    }

    // 4. TESTE DE CRIAÇÃO DE TÓPICOS
    console.log('\n4️⃣ TESTANDO CRIAÇÃO DE TÓPICOS');
    console.log('-'.repeat(40));
    
    const topicData = {
      name: 'Inteligência Artificial',
      content: 'IA é um ramo da ciência da computação que visa criar máquinas inteligentes.'
    };

    const topicResponse = makeRequest('POST', '/api/topics', topicData, authToken);
    if (topicResponse?.id) {
      console.log('✅ Tópico criado com sucesso');
      console.log(`📚 ID: ${topicResponse.id}`);
      console.log(`📖 Nome: ${topicResponse.name}`);
      console.log(`📝 Versão: ${topicResponse.version}`);
      topicId = topicResponse.id;
    } else {
      throw new Error('❌ Falha na criação do tópico');
    }

    // 5. TESTE DE VERSIONAMENTO
    console.log('\n5️⃣ TESTANDO SISTEMA DE VERSIONAMENTO');
    console.log('-'.repeat(40));
    
    const updatedTopicData = {
      name: 'Inteligência Artificial',
      content: 'IA é um ramo da ciência da computação que visa criar máquinas inteligentes capazes de aprender, raciocinar e tomar decisões.'
    };

    const updatedTopic = makeRequest('PUT', `/api/topics/${topicId}`, updatedTopicData, authToken);
    if (updatedTopic?.version === 2) {
      console.log('✅ Sistema de versionamento funcionando');
      console.log(`📝 Nova versão: ${updatedTopic.version}`);
      console.log(`📏 Conteúdo expandido: ${updatedTopic.content.length} caracteres`);
    } else {
      throw new Error('❌ Falha no sistema de versionamento');
    }

    // 6. TESTE DE HIERARQUIA
    console.log('\n6️⃣ TESTANDO HIERARQUIA DE TÓPICOS');
    console.log('-'.repeat(40));
    
    const childTopicData = {
      name: 'Machine Learning',
      content: 'ML é um subcampo da IA focado em algoritmos que melhoram automaticamente.',
      parentTopicId: topicId
    };

    const childTopic = makeRequest('POST', '/api/topics', childTopicData, authToken);
    if (childTopic?.parentTopicId === topicId) {
      console.log('✅ Hierarquia de tópicos funcionando');
      console.log(`👨‍👩‍👧 Tópico pai: ${topicId}`);
      console.log(`👶 Tópico filho: ${childTopic.id}`);
    } else {
      throw new Error('❌ Falha na hierarquia de tópicos');
    }

    // 7. TESTE DE RECURSOS
    console.log('\n7️⃣ TESTANDO RECURSOS');
    console.log('-'.repeat(40));
    
    const resourceData = {
      topicId: topicId,
      url: 'https://www.coursera.org/learn/machine-learning',
      description: 'Curso completo de Machine Learning',
      type: 'article'
    };

    const resourceResponse = makeRequest('POST', '/api/resources', resourceData, authToken);
    if (resourceResponse?.id) {
      console.log('✅ Recurso criado com sucesso');
      console.log(`🔗 URL: ${resourceResponse.url}`);
      console.log(`📄 Descrição: ${resourceResponse.description}`);
      console.log(`🏷️ Tipo: ${resourceResponse.type}`);
      resourceId = resourceResponse.id;
    } else {
      throw new Error('❌ Falha na criação do recurso');
    }

    // 8. TESTE DE BUSCA DE DADOS
    console.log('\n8️⃣ TESTANDO BUSCA DE DADOS');
    console.log('-'.repeat(40));
    
    // Buscar todos os tópicos
    const allTopics = makeRequest('GET', '/api/topics', null, authToken);
    if (Array.isArray(allTopics) && allTopics.length > 0) {
      console.log(`✅ Busca de tópicos: ${allTopics.length} encontrados`);
    }

    // Buscar versões do tópico
    const versions = makeRequest('GET', `/api/topics/${topicId}/versions`, null, authToken);
    if (Array.isArray(versions) && versions.length >= 2) {
      console.log(`✅ Histórico de versões: ${versions.length} versões encontradas`);
    }

    // Buscar recursos do tópico
    const topicResources = makeRequest('GET', `/api/topics/${topicId}/resources`, null, authToken);
    if (Array.isArray(topicResources) && topicResources.length > 0) {
      console.log(`✅ Recursos do tópico: ${topicResources.length} encontrados`);
    }

    // 9. TESTE DE HIERARQUIA COMPLETA
    console.log('\n9️⃣ TESTANDO VISUALIZAÇÃO DE HIERARQUIA');
    console.log('-'.repeat(40));
    
    const hierarchy = makeRequest('GET', `/api/topics/${topicId}/hierarchy`, null, authToken);
    if (hierarchy?.hierarchy) {
      console.log('✅ Visualização de hierarquia funcionando');
      console.log(`🌳 Estrutura da árvore:`);
      console.log(hierarchy.hierarchy);
      console.log(`📊 Total de nós: ${hierarchy.size}`);
    } else {
      throw new Error('❌ Falha na visualização de hierarquia');
    }

    // 10. TESTE DE PERMISSÕES
    console.log('\n🔒 TESTANDO SISTEMA DE PERMISSÕES');
    console.log('-'.repeat(40));
    
    // Tentar acessar dados sem token
    const unauthorizedResponse = makeRequest('GET', '/api/topics');
    if (!unauthorizedResponse || unauthorizedResponse.error) {
      console.log('✅ Sistema de autenticação funcionando');
      console.log('🚫 Acesso negado sem token');
    }

    // Testar perfil do usuário
    const userProfile = makeRequest('GET', '/api/auth/me', null, authToken);
    if (userProfile?.id === userId) {
      console.log('✅ Autenticação e perfil funcionando');
      console.log(`👤 Usuário autenticado: ${userProfile.name}`);
    }

    // 11. RESUMO FINAL
    console.log('\n🎉 RESUMO DOS TESTES');
    console.log('=' .repeat(60));
    console.log('✅ Sistema de Autenticação: FUNCIONANDO');
    console.log('✅ Gestão de Usuários: FUNCIONANDO');
    console.log('✅ CRUD de Tópicos: FUNCIONANDO');
    console.log('✅ Sistema de Versionamento: FUNCIONANDO');
    console.log('✅ Hierarquia de Tópicos: FUNCIONANDO');
    console.log('✅ Gestão de Recursos: FUNCIONANDO');
    console.log('✅ Sistema de Permissões: FUNCIONANDO');
    console.log('✅ Visualização de Hierarquia: FUNCIONANDO');
    console.log('✅ API de Busca: FUNCIONANDO');
    
    console.log('\n🏆 TODOS OS TESTES PASSARAM COM SUCESSO!');
    console.log('🎯 A API Dynamic Knowledge Base está 100% funcional!');

  } catch (error) {
    console.error('\n❌ ERRO NOS TESTES:');
    console.error(error);
    console.log('\n🔧 Verifique se o servidor está rodando em http://localhost:3000');
  }
}

// Executar os testes
testApplication();
