import { Request, Response, Router } from 'express';
import { createRateLimiter, escapeHtml } from '../security.ts';
import { dispatchServiceRequestEmails } from '../email.ts';
import { logger } from '../logger.ts';

export const serviceRequestRouter = Router();

serviceRequestRouter.post(
  '/api/solicitar-servico',
  createRateLimiter(5, 5 * 60 * 1000),
  async (req: Request, res: Response) => {
    try {
      const {
        nome,
        cargo,
        instituicao,
        email,
        telefone,
        telefoneCelular,
        telefoneFixo,
        cep,
        endereco,
        cidade,
        uf,
        idade,
        tipoServico,
        numPacientes,
        condicoes,
        mensagem,
      } = req.body;

      const protocolTicket = `REQ-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`;
      const emailSolicitante = email || 'Não informado';
      const emailClinica = (process.env.VALIDACAO_EMAIL || '').trim();
      const dataHoraFormatada = new Date().toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' });
      const telPrincipal = telefoneCelular || telefone || 'Não informado';

      // LGPD: Log estruturado sem dados pessoais (sem nome, e-mail, telefone ou endereço)
      logger.info('service_request_received', {
        protocolTicket,
        validationEmailConfigured: Boolean(emailClinica),
        tipoServico: tipoServico || 'nao_informado',
        uf: uf ? String(uf).slice(0, 2).toUpperCase() : null,
        hasPhone: Boolean(telefoneCelular || telefone),
        hasCep: Boolean(cep),
      });

      const assuntoClinica = `[Resonare Clínica] Novo Pedido de Solicitação ${protocolTicket} - ${instituicao || nome || 'Instituição'}`;

      const corpoClinicaTexto = `NOVO PEDIDO DE SOLICITAÇÃO DE SERVIÇO - RESONARE
Protocolo: ${protocolTicket}
Data/Hora: ${dataHoraFormatada}
Status: Aguardando Validação

DADOS DO SOLICITANTE:
- Responsável: ${nome || 'Não informado'}
- Cargo: ${cargo || 'Não informado'}
- Instituição: ${instituicao || 'Não informada'}
- E-mail de Contato: ${emailSolicitante}
- Celular / WhatsApp: ${telPrincipal}
${telefoneFixo ? `- Telefone Fixo: ${telefoneFixo}\n` : ''}${cep ? `- Endereço: ${endereco || ''}, ${cidade || ''}/${uf || ''} (CEP: ${cep})\n` : ''}${idade !== null && idade !== undefined ? `- Idade do Praticante: ${idade} anos\n` : ''}
CONFIGURAÇÃO DA DEMANDA:
- Tipo de Serviço: ${tipoServico || 'Não informado'}
- Estimativa de Pacientes: ${numPacientes || 'Não informado'}
- Condições Atendidas: ${Array.isArray(condicoes) ? condicoes.join(', ') : condicoes}
- Mensagem/Observações: ${mensagem || 'Nenhuma observação informada.'}

Ação requerida pela clínica: Validar as informações e dar andamento ao atendimento do solicitante (${emailSolicitante}).`;

      const corpoClinicaHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #E2E8F0; border-radius: 12px; overflow: hidden; background-color: #FFFFFF;">
        <div style="background-color: #21432D; padding: 24px; text-align: center; color: #FFFFFF;">
          <h1 style="margin: 0; font-size: 22px; font-weight: bold; letter-spacing: -0.5px;">Resonare Clinical Music Care</h1>
          <p style="margin: 6px 0 0 0; font-size: 13px; opacity: 0.9;">Novo Pedido de Solicitação de Serviço para a Clínica</p>
        </div>
        <div style="padding: 24px; color: #1E293B; line-height: 1.6;">
          <div style="background-color: #F0FDF4; border: 1px solid #BBF7D0; border-radius: 8px; padding: 12px 16px; margin-bottom: 20px;">
            <p style="margin: 0; font-size: 13px; color: #166534;"><strong>Protocolo do Pedido:</strong> <span style="font-family: monospace; font-size: 14px;">${protocolTicket}</span></p>
            <p style="margin: 4px 0 0 0; font-size: 12px; color: #15803D;"><strong>Destino na Clínica:</strong> ${escapeHtml(emailClinica || 'Equipe Clínica Resonare')}</p>
          </div>
          <h3 style="font-size: 15px; color: #21432D; border-bottom: 2px solid #E2E8F0; padding-bottom: 6px; margin-top: 0;">1. Informações do Solicitante</h3>
          <table style="width: 100%; font-size: 13px; margin-bottom: 16px; border-collapse: collapse;">
            <tr><td style="padding: 6px 0; color: #64748B; width: 140px;"><strong>Nome:</strong></td><td>${escapeHtml(nome || 'Não informado')}</td></tr>
            <tr><td style="padding: 6px 0; color: #64748B;"><strong>Cargo / Função:</strong></td><td>${escapeHtml(cargo || 'Não informado')}</td></tr>
            <tr><td style="padding: 6px 0; color: #64748B;"><strong>Instituição:</strong></td><td>${escapeHtml(instituicao || 'Não informada')}</td></tr>
            <tr><td style="padding: 6px 0; color: #64748B;"><strong>E-mail de Contato:</strong></td><td><a href="mailto:${encodeURIComponent(emailSolicitante)}" style="color: #2563EB;">${escapeHtml(emailSolicitante)}</a></td></tr>
            <tr><td style="padding: 6px 0; color: #64748B;"><strong>Celular / WhatsApp:</strong></td><td><strong>${escapeHtml(telPrincipal)}</strong></td></tr>
            ${telefoneFixo ? `<tr><td style="padding: 6px 0; color: #64748B;"><strong>Telefone Fixo:</strong></td><td>${escapeHtml(telefoneFixo)}</td></tr>` : ''}
            ${cep ? `<tr><td style="padding: 6px 0; color: #64748B;"><strong>Localização:</strong></td><td>${escapeHtml(endereco || '')}, ${escapeHtml(cidade || '')}/${escapeHtml(uf || '')} (CEP: ${escapeHtml(cep)})</td></tr>` : ''}
            ${idade !== null && idade !== undefined ? `<tr><td style="padding: 6px 0; color: #64748B;"><strong>Idade do Praticante:</strong></td><td>${Number(idade)} anos</td></tr>` : ''}
          </table>
          <h3 style="font-size: 15px; color: #21432D; border-bottom: 2px solid #E2E8F0; padding-bottom: 6px;">2. Demanda e Configuração Clínica</h3>
          <table style="width: 100%; font-size: 13px; margin-bottom: 16px; border-collapse: collapse;">
            <tr><td style="padding: 6px 0; color: #64748B; width: 140px;"><strong>Serviço:</strong></td><td><strong>${escapeHtml(tipoServico || 'Não informado')}</strong></td></tr>
            <tr><td style="padding: 6px 0; color: #64748B;"><strong>Volume Praticantes:</strong></td><td>${escapeHtml(numPacientes || 'Não informado')}</td></tr>
            <tr><td style="padding: 6px 0; color: #64748B;"><strong>Condições:</strong></td><td>${Array.isArray(condicoes) ? escapeHtml(condicoes.join(', ')) : escapeHtml(condicoes)}</td></tr>
          </table>
          <h3 style="font-size: 15px; color: #21432D; border-bottom: 2px solid #E2E8F0; padding-bottom: 6px;">3. Observações / Mensagem</h3>
          <p style="font-size: 13px; background-color: #F8FAFC; padding: 12px; border-radius: 6px; border: 1px solid #E2E8F0; margin-top: 6px;">
            ${mensagem ? escapeHtml(mensagem).replace(/\n/g, '<br/>') : '<em>Nenhuma observação informada.</em>'}
          </p>
        </div>
        <div style="background-color: #F8FAFC; padding: 12px 24px; text-align: center; font-size: 11px; color: #94A3B8; border-top: 1px solid #E2E8F0;">
          Resonare Clinical Music Care · Notificação oficial de pedido recebido pela clínica
        </div>
      </div>`;

      const assuntoConfirmacao = `[Resonare] Confirmação do seu Pedido de Serviço - Protocolo ${protocolTicket}`;
      const corpoConfirmacaoTexto = `CONFIRMAÇÃO DO PEDIDO DE SERVIÇO - RESONARE CLINICAL MUSIC CARE

Olá, ${nome || 'Prezado(a)'}!

Confirmamos que o seu pedido de solicitação de serviço foi recebido com sucesso pela equipe da clínica Resonare.

DADOS DO SEU PEDIDO:
- Protocolo: ${protocolTicket}
- Data/Hora: ${dataHoraFormatada}
- Serviço Solicitado: ${tipoServico || 'Não informado'}
- Instituição: ${instituicao || 'Não informada'}
- Telefone Informado: ${telefone || 'Não informado'}
- Status: Recebido - Em Análise Clínica

Nossa equipe está avaliando as informações e entrará em contato em até 24 horas úteis através deste e-mail (${emailSolicitante}) ou via WhatsApp no telefone informado.

${emailClinica ? `Caso tenha dúvidas, entre em contato diretamente pelo e-mail: ${emailClinica}\n\n` : ''}Atenciosamente,
Equipe Resonare Clinical Music Care`;

      const corpoConfirmacaoHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #E2E8F0; border-radius: 12px; overflow: hidden; background-color: #FFFFFF;">
        <div style="background-color: #21432D; padding: 24px; text-align: center; color: #FFFFFF;">
          <h1 style="margin: 0; font-size: 22px; font-weight: bold; letter-spacing: -0.5px;">Resonare Clinical Music Care</h1>
          <p style="margin: 6px 0 0 0; font-size: 13px; opacity: 0.9;">Confirmação de Recebimento de Solicitação</p>
        </div>
        <div style="padding: 24px; color: #1E293B; line-height: 1.6;">
          <div style="background-color: #F0FDF4; border: 1px solid #BBF7D0; border-radius: 8px; padding: 14px 16px; margin-bottom: 20px;">
            <p style="margin: 0; font-size: 14px; color: #166534; font-weight: bold;">Seu pedido foi registrado com sucesso!</p>
            <p style="margin: 4px 0 0 0; font-size: 13px; color: #15803D;">Protocolo de Acompanhamento: <strong style="font-family: monospace; font-size: 15px;">${escapeHtml(protocolTicket)}</strong></p>
          </div>
          <p style="font-size: 14px; margin-top: 0;">Olá, <strong>${escapeHtml(nome || 'Prezado(a)')}</strong>,</p>
          <p style="font-size: 13px; color: #475569;">Confirmamos que a solicitação de serviço para <strong>${escapeHtml(instituicao || 'sua instituição/consultório')}</strong> foi encaminhada para a clínica Resonare e está em fase de validação técnica.</p>
          <table style="width: 100%; font-size: 13px; margin-bottom: 16px; border-collapse: collapse;">
            <tr><td style="padding: 6px 0; color: #64748B; width: 140px;"><strong>Serviço:</strong></td><td>${escapeHtml(tipoServico || 'Não informado')}</td></tr>
            <tr><td style="padding: 6px 0; color: #64748B;"><strong>Telefone de Contato:</strong></td><td>${escapeHtml(telefone || 'Não informado')}</td></tr>
            <tr><td style="padding: 6px 0; color: #64748B;"><strong>Data/Hora do Registro:</strong></td><td>${escapeHtml(dataHoraFormatada)}</td></tr>
          </table>
        </div>
        <div style="background-color: #F8FAFC; padding: 12px 24px; text-align: center; font-size: 11px; color: #94A3B8; border-top: 1px solid #E2E8F0;">
          ${emailClinica ? `Dúvidas? Entre em contato diretamente com a clínica: <a href="mailto:${encodeURIComponent(emailClinica)}" style="color: #21432D; font-weight: bold;">${escapeHtml(emailClinica)}</a>` : 'Resonare Clinical Music Care · Canal Oficial de Atendimento'}
        </div>
      </div>`;

      const { emailClinicaDisparado, emailConfirmacaoDisparado, canalDisparo } =
        await dispatchServiceRequestEmails({
          protocolTicket,
          nome,
          emailClinica,
          emailSolicitante,
          assuntoClinica,
          corpoClinicaHtml,
          corpoClinicaTexto,
          assuntoConfirmacao,
          corpoConfirmacaoHtml,
          corpoConfirmacaoTexto,
        });

      const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
      const supabaseKey =
        process.env.SUPABASE_SERVICE_ROLE_KEY ||
        process.env.SUPABASE_ANON_KEY ||
        process.env.VITE_SUPABASE_ANON_KEY;

      if (supabaseUrl && supabaseKey && !supabaseUrl.includes('seu-projeto')) {
        try {
          await fetch(`${supabaseUrl.replace(/\/+$/, '')}/rest/v1/solicitacoes_servico_piloto`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              apikey: supabaseKey,
              Authorization: `Bearer ${supabaseKey}`,
              Prefer: 'return=minimal',
            },
            body: JSON.stringify({
              protocolo: protocolTicket,
              nome_responsavel: nome || 'Não informado',
              cargo: cargo || 'Musicoterapeuta',
              instituicao: instituicao || 'Não informada',
              email: emailSolicitante,
              telefone: telefone || 'Não informado',
              tipo_servico: tipoServico,
              num_pacientes: numPacientes,
              condicoes_atendidas: Array.isArray(condicoes) ? condicoes : [condicoes],
              mensagem: mensagem || '',
              status: 'Aguardando Validação',
            }),
          });
          console.log(`[SUPABASE] Registro ${protocolTicket} gravado com status 'Aguardando Validação'.`);
        } catch (dbErr) {
          console.warn('[SUPABASE] Falha ao gravar no Supabase:', dbErr);
        }
      }

      return res.status(200).json({
        success: true,
        protocolTicket,
        emailClinica: emailClinica || null,
        emailSolicitante,
        emailClinicaDisparado,
        emailConfirmacaoDisparado,
        canalDisparo,
        message: `Solicitação registrada com sucesso sob protocolo ${protocolTicket}. O pedido foi encaminhado à equipe clínica e a confirmação foi direcionada para ${emailSolicitante}.`,
        timestamp: new Date().toISOString(),
      });
    } catch (err: any) {
      console.error('Erro ao processar solicitação de serviço:', err);
      return res.status(500).json({
        success: false,
        error: 'Erro interno ao processar solicitação.',
      });
    }
  }
);
