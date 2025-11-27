// cep.js - Funções para busca de CEP
class CEPService {
    constructor() {
        this.baseURL = 'https://viacep.com.br/ws';
    }

    async buscarCEP(cep) {
        try {
            // Limpar CEP (remover traços e espaços)
            cep = cep.replace(/\D/g, '');
            
            // Validar CEP
            if (cep.length !== 8) {
                throw new Error('CEP deve conter 8 dígitos');
            }

            const response = await fetch(`${this.baseURL}/${cep}/json/`);
            
            if (!response.ok) {
                throw new Error('Erro na requisição do CEP');
            }

            const data = await response.json();

            if (data.erro) {
                throw new Error('CEP não encontrado');
            }

            return {
                logradouro: data.logradouro,
                bairro: data.bairro,
                cidade: data.localidade,
                estado: data.uf,
                cep: data.cep
            };
        } catch (error) {
            console.error('Erro ao buscar CEP:', error);
            throw error;
        }
    }

    formatarEndereco(endereco) {
        if (!endereco) return '';
        
        const parts = [];
        if (endereco.logradouro) parts.push(endereco.logradouro);
        if (endereco.bairro) parts.push(endereco.bairro);
        if (endereco.cidade) parts.push(endereco.cidade);
        if (endereco.estado) parts.push(endereco.estado);
        if (endereco.cep) parts.push(`CEP: ${endereco.cep}`);

        return parts.join(', ');
    }
}

// Instância global do serviço de CEP
const cepService = new CEPService();