import React from 'react';
import { Check, Mail, Send, ShieldCheck } from 'lucide-react';
import { formatPhone, validateEmail } from '../../utils/formatters.ts';

export interface ServiceRequestFormState {
  nome: string;
  cargo: string;
  instituicao: string;
  email: string;
  telefoneCelular: string;
  telefoneFixo: string;
  cep: string;
  endereco: string;
  cidade: string;
  uf: string;
  dataNascimentoPraticante: string;
  idadeCalculada: number | null;
  tipoServico: string;
  numPacientes: string;
  condicoes: string[];
  mensagem: string;
}

export interface EmailDispatchInfoState {
  clinica: boolean;
  confirmacao: boolean;
  canal: string;
  emailClinica?: string | null;
}

interface ServiceRequestSectionProps {
  formData: ServiceRequestFormState;
  setFormData: React.Dispatch<React.SetStateAction<ServiceRequestFormState>>;
  isSearchingCepLanding: boolean;
  formSubmitted: boolean;
  protocolTicket: string;
  isSubmitting: boolean;
  emailDispatchInfo: EmailDispatchInfoState | null;
  onSubmit: (e: React.FormEvent) => void;
  onCepLookup: (val: string) => void;
  onDateChange: (val: string) => void;
  onCondicaoToggle: (condicao: string) => void;
  onOpenLogin: () => void;
  onResetForm: () => void;
}

export const ServiceRequestSection: React.FC<ServiceRequestSectionProps> = ({
  formData,
  setFormData,
  isSearchingCepLanding,
  formSubmitted,
  protocolTicket,
  isSubmitting,
  emailDispatchInfo,
  onSubmit,
  onCepLookup,
  onDateChange,
  onCondicaoToggle,
  onOpenLogin,
  onResetForm,
}) => (
  <section id="solicitar-servico" className="py-16 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto w-full min-w-0">
    <div className="bg-[#FAF5EE] rounded-3xl sm:rounded-[2.5rem] p-5 sm:p-10 border border-[#E8E1DA] tactile-card overflow-hidden">
      <div className="text-center max-w-xl mx-auto mb-8">
        <span className="text-xs font-lexend font-bold uppercase tracking-wider text-[#3E674B] block mb-2">
          Credenciamento &amp; Parcerias Clínicas
        </span>
        <h2 className="font-lexend font-bold text-2xl sm:text-3xl text-[#1E1B17]">
          Solicite o Resonare para sua Instituição ou Consultório
        </h2>
        <p className="text-xs sm:text-sm text-[#635F59] mt-2">
          Preencha o formulário abaixo para agendar uma demonstração técnica guiada, piloto institucional ou suporte para credenciamento.
        </p>
      </div>

      {formSubmitted ? (
        <div className="p-8 rounded-3xl bg-[#E8F3EA] border border-[#7CA787] text-center space-y-4 animate-fade-in">
          <div className="w-16 h-16 rounded-full bg-[#3E674B] text-white mx-auto flex items-center justify-center shadow-md">
            <Check className="w-8 h-8" />
          </div>
          <h3 className="font-lexend font-bold text-xl text-[#21432D]">
            Pedido de Serviço Recebido com Sucesso!
          </h3>
          <p className="text-xs sm:text-sm text-[#3E674B] max-w-lg mx-auto leading-relaxed">
            Registramos sua demanda institucional sob o protocolo oficial{' '}
            <strong className="font-mono text-[#1E1B17]">{protocolTicket}</strong>. O formulário com todos os dados do pedido foi encaminhado ao canal oficial de validação da clínica
            {emailDispatchInfo?.emailClinica ? (
              <>
                {' '}em{' '}
                <strong className="underline text-[#1E1B17]">{emailDispatchInfo.emailClinica}</strong>
              </>
            ) : null}
            .
          </p>

          <div className="p-4 rounded-2xl bg-white border border-[#A5D1AF] max-w-md mx-auto text-xs text-[#21432D] space-y-2 text-left shadow-xs">
            <div className="flex items-center gap-2 font-bold text-[#166534]">
              <Mail className="w-4 h-4 shrink-0 text-[#3E674B]" />
              <span>Confirmação para o Solicitante</span>
            </div>
            <p className="text-[11px] text-[#475569] leading-relaxed">
              Um e-mail formal de confirmação do pedido foi direcionado para <strong>{formData.email || 'seu e-mail de contato'}</strong>. Nossa equipe entrará em contato em até <strong>24 horas úteis</strong> pelo e-mail ou WhatsApp (<strong>{formData.telefoneCelular || formData.telefoneFixo || 'Telefone não informado'}</strong>).
            </p>
            {emailDispatchInfo?.clinica ? (
              <div className="pt-1 text-[11px] text-[#166534] font-semibold flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5" />
                <span>E-mails despachados automaticamente via {emailDispatchInfo.canal || 'Gmail SMTP'}.</span>
              </div>
            ) : (
              <div className="pt-1 text-[11px] text-[#92400E] bg-[#FFFBEB] p-2 rounded-lg border border-[#FDE68A]">
                <strong>Atenção:</strong> O servidor local requer uma credencial (Senha de App do Gmail) no <code>.env</code> para entrega automática direta. Utilize os botões abaixo para enviar e validar pelo seu cliente de e-mail agora mesmo.
              </div>
            )}
          </div>

          <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
            <a
              href={`mailto:${formData.email || ''}?subject=${encodeURIComponent(`[Resonare] Confirmação do seu Pedido de Serviço ${protocolTicket}`)}&body=${encodeURIComponent(`CONFIRMAÇÃO DO PEDIDO DE SERVIÇO - RESONARE CLINICAL MUSIC CARE\n\nOlá ${formData.nome || ''},\n\nConfirmamos o recebimento da sua solicitação de serviço no Resonare sob o protocolo ${protocolTicket}.\n\nInstituição: ${formData.instituicao || 'Não informada'}\nServiço: ${formData.tipoServico}\nTelefone: ${formData.telefoneCelular || formData.telefoneFixo || 'Não informado'}\n\nA equipe da clínica já recebeu sua solicitação e responderá em até 24 horas úteis.\n\nAtenciosamente,\nEquipe Resonare`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2.5 rounded-xl bg-white border border-[#7CA787] text-[#21432D] text-xs font-lexend font-bold hover:bg-[#FAF5EE] transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Mail className="w-3.5 h-3.5 text-[#3E674B]" />
              <span>Abrir Confirmação ({formData.email || 'Meu E-mail'})</span>
            </a>
            {emailDispatchInfo?.emailClinica && (
              <a
                href={`mailto:${encodeURIComponent(emailDispatchInfo.emailClinica)}?cc=${encodeURIComponent(formData.email || '')}&subject=${encodeURIComponent(`[Resonare Clínica] Novo Pedido de Solicitação ${protocolTicket} - ${formData.instituicao || formData.nome}`)}&body=${encodeURIComponent(`NOVO PEDIDO DE SOLICITAÇÃO DE SERVIÇO - RESONARE\n\nProtocolo: ${protocolTicket}\nStatus: Aguardando Validação\n\nDADOS DO SOLICITANTE:\n- Responsável: ${formData.nome || 'Não informado'}\n- Cargo: ${formData.cargo || 'Não informado'}\n- Instituição: ${formData.instituicao || 'Não informada'}\n- E-mail do Solicitante: ${formData.email || 'Não informado'}\n- Telefone / WhatsApp: ${formData.telefoneCelular || formData.telefoneFixo || 'Não informado'}\n\nCONFIGURAÇÃO DA DEMANDA:\n- Tipo de Serviço: ${formData.tipoServico}\n- Volume de Praticantes: ${formData.numPacientes}\n- Condições Atendidas: ${formData.condicoes.join(', ')}\n\nOBSERVAÇÕES / MENSAGEM:\n${formData.mensagem || 'Nenhuma observação informada.'}\n\nSolicitação encaminhada ao canal oficial da clínica.`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-2.5 rounded-xl bg-[#21432D] text-white text-xs font-lexend font-bold hover:bg-[#183322] transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <Send className="w-3.5 h-3.5 text-[#A5D1AF]" />
                <span>Notificar Clínica ({emailDispatchInfo.emailClinica})</span>
              </a>
            )}
            <button
              onClick={onOpenLogin}
              className="px-5 py-2.5 rounded-xl bg-white border border-[#D8CEBF] text-xs font-lexend font-semibold text-[#554E45] hover:bg-[#FAF5EE] transition-all cursor-pointer"
            >
              Entrar com Login Clínico
            </button>
            <button
              onClick={onResetForm}
              className="px-5 py-2.5 rounded-xl bg-white border border-[#D8CEBF] text-xs font-lexend font-semibold text-[#554E45] hover:bg-[#FAF5EE] transition-all cursor-pointer"
            >
              Nova Solicitação
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="p-3.5 rounded-2xl bg-[#E8F3EA] border border-[#A5D1AF] flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-[#3E674B] text-white flex items-center justify-center shrink-0 shadow-xs">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div className="text-xs text-[#21432D]">
              <span className="font-lexend font-bold block">Canal Oficial de Atendimento da Clínica</span>
              <span className="text-[11px] text-[#3E674B]">
                Ao concluir o cadastro, o pedido é encaminhado ao e-mail oficial de validação da clínica (configurado no servidor) e uma confirmação oficial é enviada para o seu e-mail de contato.
              </span>
            </div>
          </div>

          <form id="formulario-solicitacao" onSubmit={onSubmit} className="space-y-4">
            <div className="flex items-center justify-between pb-1 border-b border-[#E8E1DA]">
              <span className="text-xs font-lexend font-bold text-[#1E1B17]">Solicitação Institucional e Clínica</span>
              <span className="text-[11px] font-lexend text-[#4E554D]">* Campos obrigatórios</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label htmlFor="landing-nome" className="text-xs font-lexend font-semibold text-[#414942] block mb-1">
                  Nome Completo do Responsável *
                </label>
                <input
                  id="landing-nome"
                  type="text"
                  required
                  aria-required="true"
                  value={formData.nome}
                  onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                  placeholder="Ex.: Dr. Roberto Silva"
                  className="w-full px-3.5 py-2 bg-white rounded-xl border border-[#D8CEBF] text-xs font-atkinson text-[#1E1B17] focus:outline-none focus:border-[#3E674B]"
                />
              </div>

              <div>
                <label htmlFor="landing-cargo" className="text-xs font-lexend font-semibold text-[#414942] block mb-1">
                  Função / Cargo
                </label>
                <select
                  id="landing-cargo"
                  value={formData.cargo}
                  onChange={(e) => setFormData({ ...formData, cargo: e.target.value })}
                  className="w-full px-3.5 py-2 bg-white rounded-xl border border-[#D8CEBF] text-xs font-atkinson text-[#1E1B17] focus:outline-none focus:border-[#3E674B]"
                >
                  <option value="Musicoterapeuta">Musicoterapeuta Clínico(a)</option>
                  <option value="Diretor Clínico">Diretor(a) Clínico(a) / Coordenador(a)</option>
                  <option value="Terapeuta Ocupacional">Terapeuta Ocupacional / Fonoaudiólogo(a)</option>
                  <option value="Gestor APAE/Escola">Gestor(a) de APAE ou Escola Especial</option>
                  <option value="Familiar Cuidador">Familiar / Cuidador Responsável</option>
                  <option value="Pesquisador">Pesquisador(a) Acadêmico(a)</option>
                </select>
              </div>

              <div>
                <label htmlFor="landing-instituicao" className="text-xs font-lexend font-semibold text-[#414942] block mb-1">
                  Instituição / Clínica / Família *
                </label>
                <input
                  id="landing-instituicao"
                  type="text"
                  required
                  aria-required="true"
                  value={formData.instituicao}
                  onChange={(e) => setFormData({ ...formData, instituicao: e.target.value })}
                  placeholder="Ex.: Centro de Neuroreabilitação Integrar"
                  className="w-full px-3.5 py-2 bg-white rounded-xl border border-[#D8CEBF] text-xs font-atkinson text-[#1E1B17] focus:outline-none focus:border-[#3E674B]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="landing-email" className="text-xs font-lexend font-semibold text-[#414942]">
                    E-mail de Contato *
                  </label>
                  {formData.email && (
                    <span className={`text-[10px] font-lexend font-semibold ${validateEmail(formData.email) ? 'text-[#3E674B]' : 'text-amber-700'}`}>
                      {validateEmail(formData.email) ? '✓ Válido' : 'Formato incompleto'}
                    </span>
                  )}
                </div>
                <input
                  id="landing-email"
                  type="email"
                  required
                  aria-required="true"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="contato@suaclinica.com.br"
                  className={`w-full px-3.5 py-2 bg-white rounded-xl border text-xs font-atkinson text-[#1E1B17] focus:outline-none ${
                    formData.email && validateEmail(formData.email) ? 'border-[#7CA787]' : 'border-[#D8CEBF] focus:border-[#3E674B]'
                  }`}
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="landing-telefone" className="text-xs font-lexend font-semibold text-[#414942]">
                    Telefone Celular / WhatsApp *
                  </label>
                  <span className="text-[10px] text-[#4E554D] font-mono">(XX) 9 XXXX-XXXX</span>
                </div>
                <input
                  id="landing-telefone"
                  type="tel"
                  required
                  aria-required="true"
                  value={formData.telefoneCelular}
                  onChange={(e) =>
                    setFormData({ ...formData, telefoneCelular: formatPhone(e.target.value) })
                  }
                  placeholder="(11) 9 8765-4321"
                  maxLength={17}
                  className="w-full px-3.5 py-2 bg-white rounded-xl border border-[#D8CEBF] text-xs font-atkinson text-[#1E1B17] focus:outline-none focus:border-[#3E674B]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="landing-fixo" className="text-xs font-lexend font-semibold text-[#414942]">
                    Telefone Fixo (Opcional)
                  </label>
                  <span className="text-[10px] text-[#4E554D] font-mono">(XX) XXXX-XXXX</span>
                </div>
                <input
                  id="landing-fixo"
                  type="tel"
                  value={formData.telefoneFixo}
                  onChange={(e) =>
                    setFormData({ ...formData, telefoneFixo: formatPhone(e.target.value) })
                  }
                  placeholder="(11) 3456-7890"
                  maxLength={14}
                  className="w-full px-3.5 py-2 bg-white rounded-xl border border-[#D8CEBF] text-xs font-atkinson text-[#1E1B17] focus:outline-none focus:border-[#3E674B]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="landing-cep" className="text-xs font-lexend font-semibold text-[#414942]">
                    CEP (Busca Automática)
                  </label>
                  {isSearchingCepLanding && (
                    <span className="text-[10px] text-[#3E674B] flex items-center gap-1 font-semibold animate-pulse">
                      <span className="w-2 h-2 rounded-full bg-[#3E674B] animate-ping" aria-hidden="true"></span>
                      Consultando ViaCEP...
                    </span>
                  )}
                </div>
                <div className="relative">
                  <input
                    id="landing-cep"
                    type="text"
                    value={formData.cep}
                    onChange={(e) => onCepLookup(e.target.value)}
                    placeholder="00000-000"
                    maxLength={9}
                    className="w-full px-3.5 py-2 bg-white rounded-xl border border-[#D8CEBF] text-xs font-atkinson text-[#1E1B17] focus:outline-none focus:border-[#3E674B]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-lexend font-semibold text-[#414942] block mb-1">
                  Endereço Completo
                </label>
                <input
                  type="text"
                  value={formData.endereco}
                  onChange={(e) => setFormData({ ...formData, endereco: e.target.value })}
                  placeholder="Logradouro, número, bairro"
                  className="w-full px-3.5 py-2 bg-white rounded-xl border border-[#D8CEBF] text-xs font-atkinson text-[#1E1B17] focus:outline-none focus:border-[#3E674B]"
                />
              </div>

              <div>
                <label className="text-xs font-lexend font-semibold text-[#414942] block mb-1">
                  Cidade / UF
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={formData.cidade}
                    onChange={(e) => setFormData({ ...formData, cidade: e.target.value })}
                    placeholder="Cidade"
                    className="flex-1 px-3.5 py-2 bg-white rounded-xl border border-[#D8CEBF] text-xs font-atkinson text-[#1E1B17] focus:outline-none focus:border-[#3E674B]"
                  />
                  <input
                    type="text"
                    value={formData.uf}
                    onChange={(e) =>
                      setFormData({ ...formData, uf: e.target.value.toUpperCase().slice(0, 2) })
                    }
                    placeholder="UF"
                    maxLength={2}
                    className="w-14 text-center px-2 py-2 bg-white rounded-xl border border-[#D8CEBF] text-xs font-atkinson uppercase text-[#1E1B17] focus:outline-none focus:border-[#3E674B]"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-lexend font-semibold text-[#414942]">
                    Data de Nascimento do Praticante
                  </label>
                  {formData.idadeCalculada !== null && (
                    <span className="text-[11px] font-lexend font-bold text-[#3E674B]">
                      Idade: {formData.idadeCalculada} {formData.idadeCalculada === 1 ? 'ano' : 'anos'}
                    </span>
                  )}
                </div>
                <input
                  type="date"
                  value={formData.dataNascimentoPraticante}
                  onChange={(e) => onDateChange(e.target.value)}
                  className="w-full px-3.5 py-2 bg-white rounded-xl border border-[#D8CEBF] text-xs font-atkinson text-[#1E1B17] focus:outline-none focus:border-[#3E674B]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-lexend font-semibold text-[#414942] block mb-1">
                  Tipo de Serviço Solicitado *
                </label>
                <select
                  value={formData.tipoServico}
                  onChange={(e) => setFormData({ ...formData, tipoServico: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-white rounded-xl border border-[#D8CEBF] text-xs font-atkinson text-[#1E1B17] focus:outline-none focus:border-[#3E674B]"
                >
                  <option value="Implantação Clínica Completa (Clínicas e Consultórios)">
                    Implantação Clínica Completa (Clínicas e Consultórios)
                  </option>
                  <option value="Piloto Pedagógico Institucional (APAEs e Escolas Especiais)">
                    Piloto Pedagógico Institucional (APAEs e Escolas Especiais)
                  </option>
                  <option value="Acesso Terapêutico Domiciliar (Famílias e Terapeutas Autônomos)">
                    Acesso Terapêutico Domiciliar (Famílias e Terapeutas Autônomos)
                  </option>
                  <option value="Musicoterapia Hospitalar e Cuidados Paliativos">
                    Musicoterapia Hospitalar e Cuidados Paliativos
                  </option>
                  <option value="Projeto de Pesquisa / Edital de Inovação em Saúde">
                    Projeto de Pesquisa / Edital de Inovação em Saúde
                  </option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-lexend font-semibold text-[#414942] block mb-1">
                  Número Estimado de Praticantes / Pacientes
                </label>
                <select
                  value={formData.numPacientes}
                  onChange={(e) => setFormData({ ...formData, numPacientes: e.target.value })}
                  className="w-full px-3.5 py-2 bg-white rounded-xl border border-[#D8CEBF] text-xs font-atkinson text-[#1E1B17] focus:outline-none focus:border-[#3E674B]"
                >
                  <option value="1 a 5 praticantes">1 a 5 praticantes (Consultório / Home Care)</option>
                  <option value="6 a 20 praticantes">6 a 20 praticantes (Clínica / Turma Inclusiva)</option>
                  <option value="21 a 50 praticantes">21 a 50 praticantes (APAE / Centro Especializado)</option>
                  <option value="Mais de 50 praticantes">Mais de 50 praticantes (Rede Municipal / Hospital)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-lexend font-semibold text-[#414942] block mb-2">
                Condições e Perfis Atendidos (Selecione todos que se aplicam)
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                {[
                  'TEA (Níveis 1, 2 ou 3)',
                  'Deficiência Intelectual',
                  'Atraso Motor / Coordenação',
                  'Hipersensibilidade Auditiva',
                  'Síndrome de Down',
                  'TDAH / Desregulação Vagal',
                ].map((cond) => (
                  <label
                    key={cond}
                    className="flex items-center gap-2 p-2.5 rounded-xl bg-white border border-[#E0D9D1] cursor-pointer hover:bg-[#FAF5EE]"
                  >
                    <input
                      type="checkbox"
                      checked={formData.condicoes.includes(cond)}
                      onChange={() => onCondicaoToggle(cond)}
                      className="rounded text-[#3E674B] focus:ring-[#3E674B]"
                    />
                    <span className="text-[#2E2820] text-[11px] font-medium">{cond}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-lexend font-semibold text-[#414942] block mb-1">
                Mensagem Adicional ou Necessidades Específicas
              </label>
              <textarea
                rows={3}
                value={formData.mensagem}
                onChange={(e) => setFormData({ ...formData, mensagem: e.target.value })}
                placeholder="Conte um pouco sobre sua equipe, estrutura atual de atendimento ou dúvidas técnicas..."
                className="w-full p-3.5 bg-white rounded-xl border border-[#D8CEBF] text-xs font-atkinson text-[#1E1B17] focus:outline-none focus:border-[#3E674B] leading-relaxed"
              />
            </div>

            <div className="pt-3 flex flex-col sm:flex-row items-center justify-between gap-4">
              <span className="text-[11px] text-[#727971]">
                Proteção de dados em conformidade com a LGPD e sigilo clínico.
              </span>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full sm:w-auto px-8 py-3 rounded-xl bg-[#21432D] text-white text-xs font-lexend font-bold hover:bg-[#183322] transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer disabled:opacity-75"
              >
                <Send className="w-3.5 h-3.5 text-[#A5D1AF]" />
                <span>{isSubmitting ? 'Enviando Solicitação...' : 'Enviar Solicitação de Serviço'}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  </section>
);
