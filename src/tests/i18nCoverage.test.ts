import { describe, it, expect } from 'vitest';
import { translateString } from '../i18n/systemTranslator.ts';
import { EXTENDED_PHRASE_DICTIONARY } from '../i18n/extendedTranslations.ts';

describe('Cobertura Completa de i18n (Landing Page, Painel Clínico, Laudos e Módulos)', () => {
  it('normaliza quebras de linha e indentação multi-linha de JSX antes da tradução', () => {
    const multiLineJsx = `\n      Unindo princípios de\n    `;
    expect(translateString(multiLineJsx, 'en').trim()).toBe('Combining principles of');
    expect(translateString(multiLineJsx, 'es').trim()).toBe('Uniendo principios de');
    expect(translateString(multiLineJsx, 'fr').trim()).toBe('Alliant les principes de');

    const multiLineReport =
      '• b140 (Funções da Atenção): Ganho de 12 minutos em foco sustentado.\n• b147 (Funções Psicomotoras): Redução quantificada da latência motora de 482ms para 382ms (-20.7%).\n• d115 (Ouvir): Acomodação sensorial e tolerância a espectros de 4.200Hz sem recusa.\n• d330 (Falar/Comunicação Alternativa): Aumento de 35% na intenção comunicativa mediada por pads táteis.';
    expect(translateString(multiLineReport, 'en')).toContain('Attention Functions');
    expect(translateString(multiLineReport, 'es')).toContain('Funciones de la Atención');
    expect(translateString(multiLineReport, 'fr')).toContain('Fonctions de l’Attention');
  });

  it('traduz campos críticos da Landing Page, Formulário de Serviço e Rodapé em EN, ES e FR', () => {
    const samples: Array<[string, string, string, string]> = [
      ['Cuidadores & Família', 'Caregivers & Family', 'Cuidadores y Familia', 'Aidants & Famille'],
      [
        'Solicitação Institucional e Clínica',
        'Institutional & Clinical Request',
        'Solicitud Institucional y Clínica',
        'Demande Institutionnelle et Clinique',
      ],
      [
        'Já possui credenciais de acesso ao Sonikra?',
        'Already have Sonikra access credentials?',
        '¿Ya cuenta con credenciales de acceso a Sonikra?',
        'Vous disposez déjà d’identifiants Sonikra ?',
      ],
      [
        'Implantação Clínica Completa',
        'Full Clinical Deployment',
        'Implantación Clínica Completa',
        'Déploiement Clinique Complet',
      ],
      [
        'Objetivos Clínicos & Terapêuticos',
        'Clinical & Therapeutic Objectives',
        'Objetivos Clínicos y Terapéuticos',
        'Objectifs Cliniques & Thérapeutiques',
      ],
    ];

    for (const [pt, en, es, fr] of samples) {
      expect(translateString(pt, 'en')).toBe(en);
      expect(translateString(pt, 'es')).toBe(es);
      expect(translateString(pt, 'fr')).toBe(fr);
      expect(translateString(pt, 'pt')).toBe(pt);
    }
  });

  it('traduz campos críticos do Painel Clínico, Gráficos Recharts, Perfil Sensorial e Configurações', () => {
    expect(translateString('Templates NMT Rápidos', 'en')).toBe('Quick NMT Templates');
    expect(translateString('Templates NMT Rápidos', 'fr')).toBe('Modèles NMT Rapides');

    expect(translateString('Evolução Histórica da Redução de Latência Motora', 'en')).toBe(
      'Historical Motor Latency Reduction Curve'
    );
    expect(translateString('Evolução Neurofuncional Comparativa', 'es')).toBe(
      'Evolución Neurofuncional Comparativa'
    );
    expect(translateString('Evolução Neurofuncional Comparativa', 'fr')).toBe(
      'Évolution Neurofonctionnelle Comparative'
    );

    expect(translateString('Avaliação Sensorial Estruturada (SSP / SPM)', 'en')).toBe(
      'Structured Sensory Assessment (SSP / SPM)'
    );
    expect(translateString('Sessões 1–2', 'en')).toBe('Sessions 1–2');
    expect(translateString('Sessões 11–14', 'fr')).toBe('Séances 11–14');
    expect(translateString('Escala Tipográfica do Sistema', 'en')).toBe('System Typography Scale');
    expect(translateString('Adaptação Acústica em Loop Fechado', 'fr')).toBe(
      'Adaptation Acoustique en Boucle Fermée'
    );
  });

  it('traduz Laudos Clínicos, IA Preditiva, Central Pericial e padrões dinâmicos de PDF', () => {
    expect(translateString('Laudo Clínico Estruturado gerado e baixado com sucesso!', 'en')).toBe(
      'Structured Clinical Report generated and downloaded successfully!'
    );
    expect(translateString('5. Revisão Clínica e Confirmação do Profissional Responsável', 'es')).toBe(
      '5. Revisión Clínica y Confirmación del Profesional Responsable'
    );
    expect(translateString('Central de Laudos & Relatórios Periciais', 'fr')).toBe(
      'Centre de Rapports & Expertises Cliniques'
    );
    expect(
      translateString('Relatório Trimestral de Eficácia Terapêutica (Padrão ANS / Operadoras)', 'en')
    ).toBe('Quarterly Therapeutic Efficacy Report (Health-Plan / ANS Standard)');
    expect(translateString('Gemini Clinical NMT — Inteligência Preditiva & Voz', 'en')).toBe(
      'Gemini Clinical NMT — Predictive Intelligence & Voice'
    );

    // Padrões dinâmicos usados em laudos e PDF
    expect(translateString('Página 2 de 4', 'en')).toBe('Page 2 of 4');
    expect(translateString('Página 2 de 4', 'fr')).toBe('Page 2 sur 4');
    expect(translateString('Sobrecarga Sensorial Identificada (Aos 4.5 minutos):', 'en')).toBe(
      'Sensory Overload Identified (At 4.5 minutes):'
    );
    expect(translateString('Orientação para o Cuidador (Marina):', 'en')).toBe(
      'Guidance for Caregiver (Marina):'
    );
    expect(translateString('Meta de 300ms estimada em aproximadamente 6 a 8 sessões', 'fr')).toBe(
      'Objectif de 300 ms estimé en environ 6 à 8 séances'
    );
  });

  it('garante que todas as entradas do dicionário estendido possuem traduções válidas em EN, ES e FR', () => {
    const entries = Object.entries(EXTENDED_PHRASE_DICTIONARY);
    expect(entries.length).toBeGreaterThan(250);
    for (const [key, tuple] of entries) {
      expect(key.trim().length).toBeGreaterThan(0);
      expect(tuple).toHaveLength(3);
      expect(tuple[0].trim().length).toBeGreaterThan(0);
      expect(tuple[1].trim().length).toBeGreaterThan(0);
      expect(tuple[2].trim().length).toBeGreaterThan(0);
    }
  });
});
