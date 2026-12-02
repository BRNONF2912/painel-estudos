(() => {
  'use strict';

  const STORAGE_KEY = 'painel_estudos_v3';
  const FIREBASE_CFG_KEY = 'painel_estudos_firebase_cfg';

  const PALETA_CORES = [
    '#3b5bfd', '#e11d48', '#059669', '#d97706', '#7c3aed',
    '#0284c7', '#db2777', '#0d9488', '#ea580c', '#4f46e5'
  ];

  const DIAS_SEMANA_BASE = ['seg', 'ter', 'qua', 'qui', 'sex'];
  const NOMES_DIAS = {
    seg: 'Segunda',
    ter: 'Terça',
    qua: 'Quarta',
    qui: 'Quinta',
    sex: 'Sexta',
    sab: 'Sábado'
  };

  function getDiasSemanaAtivos() {
    return state?.config?.mostrarSabado
      ? ['seg', 'ter', 'qua', 'qui', 'sex', 'sab']
      : ['seg', 'ter', 'qua', 'qui', 'sex'];
  }

  const FAIXAS_HORARIO_1H = [
    '07:00 - 08:00', '08:00 - 09:00', '09:00 - 10:00', '10:00 - 11:00',
    '11:00 - 12:00', '12:00 - 13:00', '13:00 - 14:00', '14:00 - 15:00',
    '15:00 - 16:00', '16:00 - 17:00', '17:00 - 18:00', '18:00 - 19:00',
    '19:00 - 20:00', '20:00 - 21:00', '21:00 - 22:00', '22:00 - 23:00'
  ];

  const FAIXAS_HORARIO_2H = [
    '07:00 - 09:00', '08:00 - 10:00', '09:00 - 11:00', '10:00 - 12:00',
    '13:00 - 15:00', '14:00 - 16:00', '15:00 - 17:00', '16:00 - 18:00',
    '18:00 - 20:00', '19:00 - 21:00', '20:00 - 22:00'
  ];

  const PRESETS_GRADE_HORARIOS = {
    '1h_manha': ['07:00 - 08:00', '08:00 - 09:00', '09:00 - 10:00', '10:00 - 11:00', '11:00 - 12:00'],
    '1h_tarde': ['13:00 - 14:00', '14:00 - 15:00', '15:00 - 16:00', '16:00 - 17:00', '17:00 - 18:00'],
    '1h_noite': ['18:00 - 19:00', '19:00 - 20:00', '20:00 - 21:00', '21:00 - 22:00'],
    '1h_integral': [
      '08:00 - 09:00', '09:00 - 10:00', '10:00 - 11:00', '11:00 - 12:00',
      '13:00 - 14:00', '14:00 - 15:00', '15:00 - 16:00', '16:00 - 17:00', '17:00 - 18:00'
    ],
    '2h_padrao': ['08:00 - 10:00', '10:00 - 12:00', '14:00 - 16:00', '16:00 - 18:00']
  };

  function gerarId(prefixo = 'id') {
    return `${prefixo}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function hojeISO() {
    const d = new Date();
    const ano = d.getFullYear();
    const mes = String(d.getMonth() + 1).padStart(2, '0');
    const dia = String(d.getDate()).padStart(2, '0');
    return `${ano}-${mes}-${dia}`;
  }

  function formatarDataBR(iso) {
    if (!iso || !String(iso).includes('-')) return 'Sem data';
    const [ano, mes, dia] = String(iso).split('-');
    return `${dia}/${mes}/${ano}`;
  }

  function formatarDataCurtaBR(iso) {
    if (!iso || !String(iso).includes('-')) return '';
    const [, mes, dia] = String(iso).split('-');
    return `${dia}/${mes}`;
  }

  function diferencaDiasHoje(iso) {
    if (!iso || !String(iso).includes('-')) return null;
    const [a, m, d] = String(iso).split('-').map(Number);
    const alvo = new Date(a, m - 1, d);
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    return Math.round((alvo - hoje) / 86400000);
  }

  function getSemanaISOAtual() {
    const d = new Date();
    const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    const dayNum = date.getUTCDay() || 7;
    date.setUTCDate(date.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
    const weekNo = Math.ceil((((date - yearStart) / 86400000) + 1) / 7);
    return `${date.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function sanitizarUrl(url) {
    const limpa = String(url || '').trim();
    if (!limpa) return '';
    if (/^https?:\/\//i.test(limpa)) return limpa;
    return `https://${limpa}`;
  }

  function estadoPadrao() {
    return {
      perfil: {
        nome: 'Seu',
        sobrenome: 'Nome',
        curso: '',
        foto: ''
      },
      config: {
        tema: 'claro',
        corDestaque: 'azul',
        qtdPeriodos: 10,
        cursoCH: 3600,
        focoMin: 25,
        pausaMin: 5,
        metaSemanalHoras: 10,
        mediaAprov: 6.0,
        mediaVS: 4.0,
        mediaFinalVS: 5.0,
        horasAulaPadrao: 2,
        modoFaltasPadrao: 'dias',
        mostrarSabado: false
      },
      periodoAtivo: 1,
      materias: [],
      horariosPorPeriodo: {
        1: [
          { id: gerarId('hor'), hora: '08:00 - 10:00', seg: '', ter: '', qua: '', qui: '', sex: '', sab: '' },
          { id: gerarId('hor'), hora: '10:00 - 12:00', seg: '', ter: '', qua: '', qui: '', sex: '', sab: '' },
          { id: gerarId('hor'), hora: '14:00 - 16:00', seg: '', ter: '', qua: '', qui: '', sex: '', sab: '' }
        ]
      },
      tarefas: [],
      blocoNotas: '',
      tempoPorMateria: {},
      pomodoroStats: {
        semanaId: getSemanaISOAtual(),
        minutosFocados: 0
      }
    };
  }

  let state = carregarEstado();

  const simulacoesNotas = {};
  const flashcardIndicePorProva = {};
  const flashcardVersoPorProva = {};
  let subtarefasModalTemp = [];

  const dataAtual = new Date();
  let calAno = dataAtual.getFullYear();
  let calMes = dataAtual.getMonth();
  let calDiaSelecionado = null;

  let pomoModo = 'foco';
  let pomoSegundos = (state.config.focoMin || 25) * 60;
  let pomoIntervalo = null;

  let firebaseApp = null;
  let firebaseAuth = null;
  let firebaseDb = null;
  let usuarioNuvem = null;
  let ignorarSnapshotNuvem = false;

  function carregarEstado() {
    try {
      const bruto = localStorage.getItem(STORAGE_KEY);
      if (!bruto) return estadoPadrao();
      const parsed = JSON.parse(bruto);
      if (!parsed || typeof parsed !== 'object') return estadoPadrao();
      const base = estadoPadrao();
      const merged = {
        ...base,
        ...parsed,
        perfil: { ...base.perfil, ...(parsed.perfil || {}) },
        config: { ...base.config, ...(parsed.config || {}) },
        pomodoroStats: { ...base.pomodoroStats, ...(parsed.pomodoroStats || {}) }
      };
      if (merged.pomodoroStats.semanaId !== getSemanaISOAtual()) {
        merged.pomodoroStats = { semanaId: getSemanaISOAtual(), minutosFocados: 0 };
      }
      if (!Array.isArray(merged.materias)) merged.materias = [];
      if (typeof merged.blocoNotas !== 'string') merged.blocoNotas = '';
      if (!merged.tempoPorMateria || typeof merged.tempoPorMateria !== 'object') merged.tempoPorMateria = {};
      if (merged.config.mediaFinalVS === undefined || merged.config.mediaFinalVS === null) {
        merged.config.mediaFinalVS = 5.0;
      }
      if (!merged.config.corDestaque) merged.config.corDestaque = 'azul';
      if (!merged.config.modoFaltasPadrao) merged.config.modoFaltasPadrao = 'dias';

      merged.materias.forEach((m, idx) => {
        if (!m.cor) m.cor = PALETA_CORES[idx % PALETA_CORES.length];
        if (!m.cargaHoraria) m.cargaHoraria = 60;
        if (!m.horasAula) m.horasAula = merged.config.horasAulaPadrao || 2;
        if (!m.modoFaltas) m.modoFaltas = merged.config.modoFaltasPadrao || 'dias';
        if (m.faltasHoras === undefined) m.faltasHoras = (Number(m.faltas) || 0) * m.horasAula;
        if (!Array.isArray(m.grupos)) m.grupos = [];
        if (!Array.isArray(m.links)) m.links = [];
        if (!Array.isArray(m.provas)) m.provas = [];
        m.provas.forEach((p) => {
          if (!Array.isArray(p.topicos)) p.topicos = [];
          if (!Array.isArray(p.flashcards)) p.flashcards = [];
        });
      });
      if (!Array.isArray(merged.tarefas)) merged.tarefas = [];
      merged.tarefas.forEach((t) => {
        if (!t.prioridade) t.prioridade = 'media';
      });
      if (!merged.horariosPorPeriodo || typeof merged.horariosPorPeriodo !== 'object') {
        merged.horariosPorPeriodo = base.horariosPorPeriodo;
      }
      return merged;
    } catch {
      return estadoPadrao();
    }
  }

  function salvarEstado(sincronizarNuvem = true) {
    try {
      Object.values(state.horariosPorPeriodo || {}).forEach((arr) => {
        if (Array.isArray(arr)) arr.forEach((l) => { delete l._editandoCustom; });
      });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.error('Erro ao salvar no localStorage:', e);
    }
    if (sincronizarNuvem && usuarioNuvem && firebaseDb && !ignorarSnapshotNuvem) {
      enviarEstadoParaNuvem().catch(() => {});
    }
  }

  function mostrarToast(msg) {
    const el = document.getElementById('toast-aviso');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(el._timer);
    el._timer = setTimeout(() => {
      el.hidden = true;
    }, 3200);
  }

  // CÁLCULOS ACADÊMICOS
  function calcularFaltas25(mat) {
    const ch = Math.max(1, Number(mat.cargaHoraria) || 60);
    const horasAula = Math.max(1, Number(mat.horasAula) || state.config.horasAulaPadrao || 2);
    const totalEncontros = Math.max(1, Math.floor(ch / horasAula));
    const limiteDias = Math.floor(totalEncontros * 0.25);
    const limiteHoras = Math.floor(ch * 0.25);
    const modo = mat.modoFaltas || 'dias';

    const faltasDias = Math.max(0, Number(mat.faltas) || 0);
    const faltasHoras = Math.max(0, Number(mat.faltasHoras) || 0);

    const faltas = modo === 'horas' ? faltasHoras : faltasDias;
    const limite = modo === 'horas' ? limiteHoras : limiteDias;
    const unidade = modo === 'horas' ? 'h' : 'd';

    const restantes = limite - faltas;
    const percentual = limite > 0
      ? Math.min(100, Math.round((faltas / limite) * 100))
      : (faltas > 0 ? 100 : 0);

    let nivel = 'ok';
    if (faltas > limite) nivel = 'perigo';
    else if (faltas === limite || percentual >= 75) nivel = 'alerta';

    return {
      modo,
      ch,
      horasAula,
      totalEncontros,
      limiteDias,
      limiteHoras,
      limite,
      faltas,
      faltasDias,
      faltasHoras,
      unidade,
      restantes,
      percentual,
      nivel
    };
  }

  function calcularSituacaoMateria(mat, simOverride = null) {
    const mediaAprov = Number(state.config.mediaAprov) || 6.0;
    const mediaVS = Number(state.config.mediaVS) || 4.0;
    const mediaFinalVS = Number(state.config.mediaFinalVS) || 5.0;
    const provas = mat.provas || [];

    const notasFonte = simOverride ? simOverride.notas : (mat.notas || {});
    const vrFonte = simOverride ? simOverride.notaVR : mat.notaVR;
    const vsFonte = simOverride ? simOverride.notaVS : mat.notaVS;

    const vrNum = vrFonte !== '' && vrFonte !== null && vrFonte !== undefined && !isNaN(parseFloat(vrFonte))
      ? parseFloat(vrFonte)
      : null;
    const vsNum = vsFonte !== '' && vsFonte !== null && vsFonte !== undefined && !isNaN(parseFloat(vsFonte))
      ? parseFloat(vsFonte)
      : null;

    const grupos = Array.isArray(mat.grupos) && mat.grupos.length > 0
      ? mat.grupos
      : [{ id: 'grp_default', nome: 'Geral', peso: 100 }];

    const itens = provas.map((p) => {
      const raw = notasFonte[p.id];
      const val = raw !== '' && raw !== null && raw !== undefined && !isNaN(parseFloat(raw))
        ? parseFloat(raw)
        : null;
      const peso = Math.max(0.1, parseFloat(mat.pesos?.[p.id]) || 1);
      const grupoValido = grupos.some((g) => g.id === p.grupoId) ? p.grupoId : grupos[0].id;
      return { id: p.id, nome: p.nome, nota: val, peso, grupoId: grupoValido, substituidaPorVR: false };
    });

    if (vrNum !== null && itens.length > 0) {
      const idxVazia = itens.findIndex((i) => i.nota === null);
      if (idxVazia !== -1) {
        itens[idxVazia].nota = vrNum;
        itens[idxVazia].substituidaPorVR = true;
      } else if (mat.vrMelhoraMenor) {
        let menorIdx = 0;
        for (let i = 1; i < itens.length; i++) {
          if (itens[i].nota < itens[menorIdx].nota) menorIdx = i;
        }
        if (vrNum > itens[menorIdx].nota) {
          itens[menorIdx].nota = vrNum;
          itens[menorIdx].substituidaPorVR = true;
        }
      }
    }

    const preenchidas = itens.filter((i) => i.nota !== null);
    const faltantes = itens.filter((i) => i.nota === null);

    let mediaParcial = null;
    let gruposResumo = [];

    if (mat.tipoMedia === 'grupos') {
      gruposResumo = grupos.map((g) => {
        const pesoG = Math.max(0.1, parseFloat(g.peso) || 0);
        const itensG = itens.filter((i) => i.grupoId === g.id);
        const preG = itensG.filter((i) => i.nota !== null);
        const subMedia = preG.length > 0
          ? preG.reduce((acc, i) => acc + i.nota, 0) / preG.length
          : null;
        return {
          id: g.id,
          nome: g.nome,
          peso: pesoG,
          totalItens: itensG.length,
          preenchidosCount: preG.length,
          faltantesCount: itensG.length - preG.length,
          somaPreenchida: preG.reduce((acc, i) => acc + i.nota, 0),
          subMedia
        };
      });

      const gruposComNota = gruposResumo.filter((g) => g.subMedia !== null);
      if (gruposComNota.length > 0) {
        const somaPond = gruposComNota.reduce((acc, g) => acc + g.subMedia * g.peso, 0);
        const somaPesos = gruposComNota.reduce((acc, g) => acc + g.peso, 0);
        mediaParcial = somaPesos > 0 ? somaPond / somaPesos : 0;
      }
    } else if (preenchidas.length > 0) {
      if (mat.tipoMedia === 'ponderada') {
        const somaPond = preenchidas.reduce((acc, i) => acc + i.nota * i.peso, 0);
        const somaPesos = preenchidas.reduce((acc, i) => acc + i.peso, 0);
        mediaParcial = somaPesos > 0 ? somaPond / somaPesos : 0;
      } else {
        const soma = preenchidas.reduce((acc, i) => acc + i.nota, 0);
        mediaParcial = soma / preenchidas.length;
      }
    }

    let previsao = null;
    if (preenchidas.length > 0 && faltantes.length > 0) {
      if (mat.tipoMedia === 'grupos') {
        const gruposAtivos = gruposResumo.filter((g) => g.totalItens > 0);
        const pesoTotalAtivo = gruposAtivos.reduce((acc, g) => acc + g.peso, 0);
        const pontosFixos = gruposAtivos.reduce(
          (acc, g) => acc + (g.somaPreenchida / g.totalItens) * g.peso,
          0
        );
        const fatorX = gruposAtivos.reduce(
          (acc, g) => acc + (g.faltantesCount / g.totalItens) * g.peso,
          0
        );
        if (fatorX > 0 && pesoTotalAtivo > 0) {
          const necAprov = (mediaAprov * pesoTotalAtivo - pontosFixos) / fatorX;
          const necVS = (mediaVS * pesoTotalAtivo - pontosFixos) / fatorX;
          previsao = formatarTextoPrevisao(necAprov, necVS, faltantes.length, mediaAprov, mediaVS);
        }
      } else if (mat.tipoMedia === 'ponderada') {
        const pesoTotal = itens.reduce((acc, i) => acc + i.peso, 0);
        const pontosAtuais = preenchidas.reduce((acc, i) => acc + i.nota * i.peso, 0);
        const pesoRestante = faltantes.reduce((acc, i) => acc + i.peso, 0);
        const necAprov = (mediaAprov * pesoTotal - pontosAtuais) / pesoRestante;
        const necVS = (mediaVS * pesoTotal - pontosAtuais) / pesoRestante;
        previsao = formatarTextoPrevisao(necAprov, necVS, faltantes.length, mediaAprov, mediaVS);
      } else {
        const totalProvas = itens.length;
        const pontosAtuais = preenchidas.reduce((acc, i) => acc + i.nota, 0);
        const necAprov = (mediaAprov * totalProvas - pontosAtuais) / faltantes.length;
        const necVS = (mediaVS * totalProvas - pontosAtuais) / faltantes.length;
        previsao = formatarTextoPrevisao(necAprov, necVS, faltantes.length, mediaAprov, mediaVS);
      }
    }

    let mediaFinal = mediaParcial;
    let status = 'Cursando';
    let statusClasse = '';
    let precisaVS = false;

    if (provas.length === 0 || preenchidas.length === 0) {
      status = 'Sem notas';
    } else if (faltantes.length > 0) {
      status = `Parcial (${preenchidas.length}/${itens.length})`;
    } else {
      if (mediaParcial >= mediaAprov) {
        status = 'Aprovado';
        statusClasse = 'aprovado';
        mediaFinal = mediaParcial;
      } else if (mediaParcial < mediaVS) {
        status = 'Reprovado';
        statusClasse = 'reprovado';
        mediaFinal = mediaParcial;
      } else {
        precisaVS = true;
        if (vsNum !== null) {
          mediaFinal = (mediaParcial + vsNum) / 2;
          if (mediaFinal >= mediaFinalVS) {
            status = 'Aprovado (VS)';
            statusClasse = 'aprovado';
          } else {
            status = 'Reprovado (VS)';
            statusClasse = 'reprovado';
          }
        } else {
          const necNaVS = Math.max(0, mediaFinalVS * 2 - mediaParcial);
          status = `VS (precisa ${necNaVS.toFixed(1)})`;
          statusClasse = 'vs';
        }
      }
    }

    return {
      itens,
      gruposResumo,
      mediaParcial,
      mediaFinal,
      status,
      statusClasse,
      precisaVS,
      previsao
    };
  }

  function formatarTextoPrevisao(necAprov, necVS, qtdFaltantes, mediaAprov, mediaVS) {
    const sufixo = qtdFaltantes > 1 ? ` em cada uma das ${qtdFaltantes} provas restantes` : ' na próxima prova';
    if (necAprov <= 0) {
      return {
        tipo: 'concluido',
        texto: `🎉 Você já garantiu média ≥ ${mediaAprov.toFixed(1)} para aprovação direta!`
      };
    }
    if (necAprov <= 10) {
      return {
        tipo: 'normal',
        texto: `🎯 Precisa de ${necAprov.toFixed(1)}${sufixo} para passar direto (média ${mediaAprov.toFixed(1)}).`
      };
    }
    if (necVS <= 10) {
      return {
        tipo: 'alerta',
        texto: `⚠️ Média direta inatingível (>10). Precisa de ${Math.max(0, necVS).toFixed(1)}${sufixo} para ir à VS.`
      };
    }
    return {
      tipo: 'alerta',
      texto: `🚨 Pontuação insuficiente mesmo para VS (precisaria de ${necVS.toFixed(1)}).`
    };
  }

  function calcularCRPeriodo(periodo, usarSimulacao = false) {
    const mats = state.materias.filter((m) => Number(m.periodo) === Number(periodo));
    let somaPond = 0;
    let somaCH = 0;
    mats.forEach((m) => {
      const sim = usarSimulacao ? simulacoesNotas[m.id] : null;
      const sit = calcularSituacaoMateria(m, sim);
      if (sit.mediaFinal !== null) {
        const ch = Number(m.cargaHoraria) || 60;
        somaPond += sit.mediaFinal * ch;
        somaCH += ch;
      }
    });
    return somaCH > 0 ? (somaPond / somaCH) : null;
  }

  function calcularCRGeral() {
    let somaPond = 0;
    let somaCH = 0;
    state.materias.forEach((m) => {
      const sit = calcularSituacaoMateria(m);
      if (sit.mediaFinal !== null) {
        const ch = Number(m.cargaHoraria) || 60;
        somaPond += sit.mediaFinal * ch;
        somaCH += ch;
      }
    });
    return somaCH > 0 ? (somaPond / somaCH) : null;
  }

  // WIDGET: AULA ATUAL / PRÓXIMA AULA
  function parseIntervaloMinutos(textoHora, duracaoPadraoMin = 120) {
    if (!textoHora) return null;
    const matches = [...String(textoHora).matchAll(/(\d{1,2})\s*(?:[:hH]\s*(\d{2})|[hH])/g)];
    if (matches.length === 0) return null;

    const iniH = parseInt(matches[0][1], 10);
    const iniM = matches[0][2] ? parseInt(matches[0][2], 10) : 0;
    if (iniH > 23 || iniM > 59) return null;
    const inicio = iniH * 60 + iniM;

    let fim = inicio + duracaoPadraoMin;
    if (matches.length >= 2) {
      const fimH = parseInt(matches[1][1], 10);
      const fimM = matches[1][2] ? parseInt(matches[1][2], 10) : 0;
      if (fimH <= 23 && fimM <= 59) {
        const f = fimH * 60 + fimM;
        if (f > inicio) fim = f;
      }
    }
    return { inicio, fim };
  }

  function formatarMinutosHHMM(minTotal) {
    const h = Math.floor(minTotal / 60);
    const m = minTotal % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }

  function atualizarWidgetAulaAtual() {
    const el = document.getElementById('widget-aula-atual');
    if (!el) return;

    const agora = new Date();
    const diaIdx = agora.getDay();
    const mapaDias = { 1: 'seg', 2: 'ter', 3: 'qua', 4: 'qui', 5: 'sex', 6: 'sab' };
    const chaveDia = mapaDias[diaIdx];

    el.className = 'aula-atual-pill';

    if (!chaveDia || (chaveDia === 'sab' && !state.config.mostrarSabado)) {
      el.textContent = '📅 Fim de semana • Nenhuma aula programada hoje';
      return;
    }

    const linhas = state.horariosPorPeriodo[state.periodoAtivo] || [];
    const agoraMin = agora.getHours() * 60 + agora.getMinutes();

    const aulasHoje = [];
    linhas.forEach((linha) => {
      const matId = linha[chaveDia];
      if (!matId) return;
      const mat = state.materias.find((m) => m.id === matId);
      if (!mat) return;
      const durMin = (Number(mat.horasAula) || state.config.horasAulaPadrao || 2) * 60;
      const intervalo = parseIntervaloMinutos(linha.hora, durMin);
      if (!intervalo) return;
      aulasHoje.push({
        mat,
        inicio: intervalo.inicio,
        fim: intervalo.fim
      });
    });

    aulasHoje.sort((a, b) => a.inicio - b.inicio);

    const aulasAgrupadas = [];
    aulasHoje.forEach((aula) => {
      const ant = aulasAgrupadas[aulasAgrupadas.length - 1];
      if (ant && ant.mat.id === aula.mat.id && aula.inicio <= ant.fim) {
        ant.fim = Math.max(ant.fim, aula.fim);
      } else {
        aulasAgrupadas.push({ ...aula });
      }
    });
    aulasHoje.length = 0;
    aulasHoje.push(...aulasAgrupadas);

    if (aulasHoje.length === 0) {
      el.textContent = `📅 Nenhuma aula cadastrada para ${NOMES_DIAS[chaveDia]}`;
      return;
    }

    const emAndamento = aulasHoje.find((a) => agoraMin >= a.inicio && agoraMin < a.fim);
    if (emAndamento) {
      const salaTxt = emAndamento.mat.sala ? ` • Sala: ${emAndamento.mat.sala}` : '';
      el.classList.add('em-aula');
      el.textContent = `🟢 Agora: ${emAndamento.mat.nome}${salaTxt} (até ${formatarMinutosHHMM(emAndamento.fim)})`;
      return;
    }

    const proxima = aulasHoje.find((a) => a.inicio > agoraMin);
    if (proxima) {
      const diff = proxima.inicio - agoraMin;
      const tempoTxt = diff >= 60
        ? `${Math.floor(diff / 60)}h${diff % 60 > 0 ? String(diff % 60).padStart(2, '0') + 'm' : ''}`
        : `${diff} min`;
      const salaTxt = proxima.mat.sala ? ` • Sala: ${proxima.mat.sala}` : '';
      el.classList.add('proxima');
      el.textContent = `⏳ Próxima em ${tempoTxt}: ${proxima.mat.nome} (${formatarMinutosHHMM(proxima.inicio)})${salaTxt}`;
      return;
    }

    el.textContent = `✅ Aulas de ${NOMES_DIAS[chaveDia]} encerradas`;
  }

  // REVISÃO ESPAÇADA
  function verificarStatusRevisaoTopico(topico) {
    if (!topico.estudado || !topico.dataEstudado) return null;
    const diff = diferencaDiasHoje(topico.dataEstudado);
    if (diff === null) return null;
    const diasPassados = -diff;
    const nivel = Number(topico.nivelRevisao) || 0;

    if (diasPassados >= 7 && nivel < 7) {
      return { precisa: true, tipo: '7d', label: `🔔 Revisão de 7 dias (${diasPassados}d)` };
    }
    if (diasPassados >= 3 && nivel < 3) {
      return { precisa: true, tipo: '3d', label: `🔔 Revisão de 3 dias (${diasPassados}d)` };
    }
    if (nivel >= 7) {
      return { precisa: false, tipo: 'ok', label: '✅ Revisões 3d e 7d concluídas' };
    }
    if (nivel >= 3) {
      const falta7 = Math.max(0, 7 - diasPassados);
      return { precisa: false, tipo: 'ok', label: `✓ 3d feita • Próx. revisão em ${falta7}d` };
    }
    const falta3 = Math.max(0, 3 - diasPassados);
    return { precisa: false, tipo: 'aguardando', label: `⏱️ Revisão 3d em ${falta3}d` };
  }

  function listarPendenciasRevisaoEspacada(periodoFiltro = null) {
    const lista = [];
    state.materias.forEach((mat) => {
      if (periodoFiltro && Number(mat.periodo) !== Number(periodoFiltro)) return;
      (mat.provas || []).forEach((prova) => {
        (prova.topicos || []).forEach((top) => {
          const rev = verificarStatusRevisaoTopico(top);
          if (rev && rev.precisa) {
            lista.push({ mat, prova, topico: top, rev });
          }
        });
      });
    });
    return lista;
  }

  // RENDERIZAÇÃO GERAL E TOPBAR
  function renderizarTudo() {
    if (!document.body.dataset.desktopView) document.body.dataset.desktopView = 'painel';
    if (!document.body.dataset.mobileTab) document.body.dataset.mobileTab = 'painel';

    aplicarTema();
    renderizarTopbar();
    renderizarSaudacaoEData();
    renderizarSelectsPeriodos();
    renderizarMaterias();
    renderizarNotas();
    renderizarBlocoNotas();
    renderizarSelectsMaterias();
    renderizarKanban();
    renderizarHorarios();
    renderizarCalendario();
    renderizarAbaEstudos();
    renderizarAbaCurso();
    renderizarPreviewImpressao();
    const selHorasAulaForm = document.getElementById('input-horas-aula');
    if (selHorasAulaForm) {
      selHorasAulaForm.value = String(state.config.horasAulaPadrao || 2);
    }
    atualizarWidgetAulaAtual();
    atualizarPomodoroMetaUI();
  }

  function aplicarTema() {
    const tema = state.config.tema || 'claro';
    const cor = state.config.corDestaque || 'azul';
    document.body.classList.toggle('dark', tema === 'escuro');
    document.body.classList.toggle('oled', tema === 'oled');
    document.body.dataset.accent = cor;

    const btnTema = document.getElementById('btn-tema');
    if (btnTema) {
      btnTema.textContent = tema === 'claro' ? '🌙' : tema === 'escuro' ? '🖤' : '☀️';
      btnTema.title = `Tema: ${tema === 'claro' ? 'Claro' : tema === 'escuro' ? 'Escuro' : 'Escuro OLED'} (clique para alternar)`;
    }
  }

  function renderizarBlocoNotas() {
    const textarea = document.getElementById('input-bloco-notas');
    const charsEl = document.getElementById('bloco-notas-chars');
    if (!textarea) return;
    if (document.activeElement !== textarea) {
      textarea.value = state.blocoNotas || '';
    }
    if (charsEl) {
      const len = (state.blocoNotas || '').length;
      charsEl.textContent = `${len} caractere${len === 1 ? '' : 's'}`;
    }
  }

  function renderizarTopbar() {
    const nomeCompleto = `${state.perfil.nome || 'Seu'} ${state.perfil.sobrenome || 'Nome'}`.trim();
    const iniciais = `${(state.perfil.nome || 'S')[0] || ''}${(state.perfil.sobrenome || 'N')[0] || ''}`.toUpperCase();

    document.getElementById('topbar-nome-completo').textContent = nomeCompleto;
    const cursoEl = document.getElementById('topbar-curso-sub');
    if (state.perfil.curso) {
      cursoEl.textContent = state.perfil.curso;
      cursoEl.hidden = false;
    } else {
      cursoEl.hidden = true;
    }

    const imgEl = document.getElementById('topbar-avatar-img');
    const iniEl = document.getElementById('topbar-avatar-iniciais');
    if (state.perfil.foto) {
      imgEl.src = state.perfil.foto;
      imgEl.hidden = false;
      iniEl.hidden = true;
    } else {
      imgEl.hidden = true;
      iniEl.textContent = iniciais || 'SN';
      iniEl.hidden = false;
    }

    let pendencias = 0;
    state.materias.forEach((m) => {
      (m.provas || []).forEach((p) => {
        (p.topicos || []).forEach((t) => {
          if (!t.estudado) pendencias++;
          else {
            const r = verificarStatusRevisaoTopico(t);
            if (r && r.precisa) pendencias++;
          }
        });
      });
    });
    const badgeEst = document.getElementById('badge-pendencias-estudo');
    if (badgeEst) {
      badgeEst.textContent = pendencias;
      badgeEst.hidden = pendencias === 0;
    }
  }

  function renderizarSaudacaoEData() {
    const hora = new Date().getHours();
    const saud = hora < 12 ? 'Bom dia' : hora < 18 ? 'Boa tarde' : 'Boa noite';
    const primeiroNome = state.perfil.nome && state.perfil.nome !== 'Seu' ? `, ${state.perfil.nome}` : '';
    document.getElementById('texto-saudacao').textContent = `${saud}${primeiroNome}!`;

    const opcoes = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
    document.getElementById('texto-data').textContent = new Date().toLocaleDateString('pt-BR', opcoes);
  }

  function renderizarSelectsPeriodos() {
    const qtd = Math.max(1, Math.min(20, Number(state.config.qtdPeriodos) || 10));
    if (state.periodoAtivo > qtd) state.periodoAtivo = qtd;

    document.getElementById('label-qtd-periodos').textContent = qtd;
    document.getElementById('horarios-periodo-tag').textContent = `${state.periodoAtivo}º Período`;

    const selAtivo = document.getElementById('select-periodo-ativo');
    const selEstudos = document.getElementById('estudos-filtro-periodo');
    const selPrint = document.getElementById('print-periodo');

    const estValAnterior = selEstudos.value || String(state.periodoAtivo);
    const printValAnterior = selPrint.value || String(state.periodoAtivo);

    [selAtivo, selEstudos, selPrint].forEach((sel) => {
      if (!sel) return;
      sel.innerHTML = '';
      for (let i = 1; i <= qtd; i++) {
        const opt = document.createElement('option');
        opt.value = String(i);
        opt.textContent = `${i}º Período`;
        sel.appendChild(opt);
      }
    });

    selAtivo.value = String(state.periodoAtivo);
    selEstudos.value = Number(estValAnterior) <= qtd ? estValAnterior : String(state.periodoAtivo);
    selPrint.value = Number(printValAnterior) <= qtd ? printValAnterior : String(state.periodoAtivo);
  }

  // MATÉRIAS
  function renderizarMaterias() {
    const container = document.getElementById('lista-materias');
    const matsPeriodo = state.materias.filter((m) => Number(m.periodo) === Number(state.periodoAtivo));
    document.getElementById('total-materias-badge').textContent = matsPeriodo.length;

    if (matsPeriodo.length === 0) {
      container.innerHTML = `<p class="texto-vazio">Nenhuma matéria cadastrada no <strong>${state.periodoAtivo}º Período</strong>. Adicione acima!</p>`;
      return;
    }

    container.innerHTML = matsPeriodo.map((mat) => {
      const f25 = calcularFaltas25(mat);
      const provasHtml = (mat.provas || []).map((p) => {
        const dias = diferencaDiasHoje(p.data);
        const diasStr = dias === null ? '' : dias === 0 ? '(Hoje)' : dias > 0 ? `(em ${dias}d)` : `(há ${Math.abs(dias)}d)`;
        return `
          <li class="item-prova">
            <div>
              <span class="badge-prova">${escapeHtml(p.nome)}</span>
              <span>${formatarDataBR(p.data)} <small class="dias-tag">${diasStr}</small></span>
            </div>
            <div class="item-prova-acoes">
              <button type="button" class="btn-estudar-prova-mini" data-acao="ir-estudar" data-mat="${mat.id}" title="Abrir roteiro e flashcards desta prova">📖 Estudar</button>
              <button type="button" class="btn-del" data-acao="del-prova" data-mat="${mat.id}" data-prova="${p.id}" title="Excluir prova">×</button>
            </div>
          </li>
        `;
      }).join('');

      const linksHtml = (mat.links || []).map((lk) => `
        <span class="link-chip">
          <a href="${escapeHtml(sanitizarUrl(lk.url))}" target="_blank" rel="noopener noreferrer" title="${escapeHtml(lk.url)}">🔗 ${escapeHtml(lk.titulo)}</a>
          <button type="button" class="btn-del" data-acao="del-link" data-mat="${mat.id}" data-link="${lk.id}" title="Remover link">×</button>
        </span>
      `).join('');

      const unidExtenso = f25.modo === 'horas' ? 'hora(s)' : 'dia(s)';
      const msgFaltas = f25.restantes > 0
        ? `Pode faltar mais <strong>${f25.restantes} ${unidExtenso}</strong> (máx: ${f25.limite}${f25.unidade})`
        : f25.restantes === 0
          ? `⚠️ <strong>No limite!</strong> 0 ${unidExtenso} restantes (máx: ${f25.limite}${f25.unidade})`
          : `🚨 <strong>Estourou</strong> em ${Math.abs(f25.restantes)} ${unidExtenso}!`;

      const controlesFaltaHtml = f25.modo === 'horas'
        ? `
          <div class="faltas-botoes">
            <button type="button" class="btn-falta" data-acao="falta-hora-delta" data-delta="-1" data-mat="${mat.id}" title="Remover 1h">-1</button>
            <span class="faltas-num">${f25.faltas}h</span>
            <button type="button" class="btn-falta" data-acao="falta-hora-delta" data-delta="1" data-mat="${mat.id}" title="Adicionar 1h">+1</button>
            <button type="button" class="btn-falta-rapida" data-acao="falta-hora-delta" data-delta="2" data-mat="${mat.id}" title="Adicionar aula de 2h">+2h</button>
            <button type="button" class="btn-falta-rapida" data-acao="falta-hora-delta" data-delta="4" data-mat="${mat.id}" title="Adicionar aula de 4h">+4h</button>
          </div>
        `
        : `
          <div class="faltas-botoes">
            <button type="button" class="btn-falta" data-acao="falta-menos" data-mat="${mat.id}">-</button>
            <span class="faltas-num">${f25.faltas}</span>
            <button type="button" class="btn-falta" data-acao="falta-mais" data-mat="${mat.id}">+</button>
          </div>
        `;

      return `
        <div class="materia-card ${mat.fechada ? 'fechada' : ''}" style="--mat-cor: ${escapeHtml(mat.cor || '#3b5bfd')}">
          <div class="materia-topo" data-acao="toggle-materia" data-mat="${mat.id}">
            <div class="materia-titulo-info">
              <div class="materia-nome-row">
                <span class="cor-bolinha"></span>
                <span>${escapeHtml(mat.nome)}</span>
              </div>
              <div class="materia-sub-tags">
                ${mat.sala ? `<span class="badge-sala">📍 ${escapeHtml(mat.sala)}</span>` : ''}
                <span class="badge-horas-mini">${f25.ch}h (${f25.horasAula}h/dia)</span>
                <span class="badge-faltas-mini ${f25.nivel === 'ok' ? '' : f25.nivel}">
                  Faltas: ${f25.faltas}/${f25.limite}${f25.unidade}
                </span>
              </div>
            </div>
            <div class="materia-topo-acoes">
              <button type="button" class="btn-editar-materia" data-acao="editar-materia" data-mat="${mat.id}" title="Editar matéria, cor, sala e carga horária">✎</button>
              <button type="button" class="btn-del" data-acao="del-materia" data-mat="${mat.id}" title="Excluir matéria">×</button>
            </div>
          </div>

          <div class="materia-corpo">
            <div class="faltas-box">
              <div class="faltas-controles">
                <div style="display:flex; align-items:center; gap:6px;">
                  <span>Faltas:</span>
                  <div class="faltas-modo-switch" title="Alternar contagem entre dias e horas">
                    <button type="button" class="btn-modo-falta ${f25.modo === 'dias' ? 'ativo' : ''}" data-acao="modo-faltas" data-modo="dias" data-mat="${mat.id}">Dias</button>
                    <button type="button" class="btn-modo-falta ${f25.modo === 'horas' ? 'ativo' : ''}" data-acao="modo-faltas" data-modo="horas" data-mat="${mat.id}">Horas</button>
                  </div>
                </div>
                ${controlesFaltaHtml}
                <span class="faltas-restantes-pill ${f25.nivel === 'ok' ? '' : f25.nivel}">${msgFaltas}</span>
              </div>
              <div class="faltas-regra-25">
                <span>Regra 25% (${f25.totalEncontros} encontros):</span>
                <div class="faltas-regra-inputs">
                  <input type="number" class="input-mini-25" value="${f25.ch}" min="10" max="300" step="5" data-acao="mudar-ch" data-mat="${mat.id}" title="Carga horária total (h)">h
                  <span>/</span>
                  <input type="number" class="input-mini-25" value="${f25.horasAula}" min="1" max="8" step="1" data-acao="mudar-horas-aula" data-mat="${mat.id}" title="Horas por encontro">h/aula
                </div>
              </div>
              <div class="barra-faltas-bg">
                <div class="barra-faltas-fill ${f25.nivel === 'ok' ? '' : f25.nivel}" style="width: ${f25.percentual}%"></div>
              </div>
            </div>

            <div class="materia-links-box">
              <div class="materia-links-titulo">🔗 Links Rápidos (Classroom, Drive, PDFs, Playlists)</div>
              ${linksHtml ? `<div class="materia-links-lista">${linksHtml}</div>` : ''}
              <form class="form-link-mini" data-form="add-link" data-mat="${mat.id}">
                <input type="text" name="titulo" placeholder="Título (ex: Drive)" required>
                <input type="text" name="url" placeholder="https://..." required>
                <button type="submit" class="btn-secundario">+</button>
              </form>
            </div>

            <ul class="lista-provas">${provasHtml}</ul>

            <form class="form-prova" data-form="add-prova" data-mat="${mat.id}">
              <input type="text" name="nome" placeholder="P1" value="P${(mat.provas || []).length + 1}" required>
              <input type="date" name="data" required>
              <button type="submit" class="btn-primario">+ Prova</button>
            </form>

            <div class="datas-extras-box">
              <div class="data-extra-linha">
                <span class="badge-vr">VR</span>
                <input type="date" value="${mat.dataVR || ''}" data-acao="data-vr" data-mat="${mat.id}">
              </div>
              <div class="data-extra-linha">
                <span class="badge-vs">VS</span>
                <input type="date" value="${mat.dataVS || ''}" data-acao="data-vs" data-mat="${mat.id}">
              </div>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  // NOTAS & SIMULADOR
  function renderizarNotas() {
    const ativo = document.activeElement;
    let focoInfo = null;
    if (ativo && ativo.closest('#lista-notas') && ativo.dataset.acao) {
      focoInfo = {
        acao: ativo.dataset.acao,
        mat: ativo.dataset.mat,
        prova: ativo.dataset.prova || '',
        selStart: ativo.selectionStart,
        selEnd: ativo.selectionEnd
      };
    }

    const container = document.getElementById('lista-notas');
    const matsPeriodo = state.materias.filter((m) => Number(m.periodo) === Number(state.periodoAtivo));

    const temSimulacaoAtiva = matsPeriodo.some((m) => Boolean(simulacoesNotas[m.id]));
    const cr = calcularCRPeriodo(state.periodoAtivo, temSimulacaoAtiva);
    const crBadge = document.getElementById('cr-semestre-badge');
    crBadge.textContent = cr !== null ? `CR${temSimulacaoAtiva ? ' (Sim.)' : ''}: ${cr.toFixed(2)}` : 'CR: —';
    crBadge.className = 'pill-contador';
    if (cr !== null) {
      crBadge.classList.add(cr >= state.config.mediaAprov ? 'aprovado' : cr >= state.config.mediaVS ? 'alerta' : 'perigo');
    }

    if (matsPeriodo.length === 0) {
      container.innerHTML = '<p class="texto-vazio">Cadastre matérias e provas para calcular médias, VR, VS e simular cenários.</p>';
      return;
    }

    container.innerHTML = matsPeriodo.map((mat) => {
      const sim = simulacoesNotas[mat.id] || null;
      const emSimulacao = Boolean(sim);
      const sit = calcularSituacaoMateria(mat, sim);

      const notasFonte = emSimulacao ? sim.notas : (mat.notas || {});
      const vrFonte = emSimulacao ? sim.notaVR : (mat.notaVR ?? '');
      const vsFonte = emSimulacao ? sim.notaVS : (mat.notaVS ?? '');

      const gruposMat = Array.isArray(mat.grupos) && mat.grupos.length > 0 ? mat.grupos : [];

      const gruposEditorHtml = mat.tipoMedia === 'grupos' ? `
        <div class="grupos-avaliacao-box">
          <div class="grupos-avaliacao-header">
            <span>🧩 Grupos de Avaliação (Pesos & Sub-médias)</span>
            <button type="button" class="btn-mini" data-acao="add-grupo" data-mat="${mat.id}">+ Grupo</button>
          </div>
          ${sit.gruposResumo.map((g) => `
            <div class="grupo-item-linha">
              <input type="text" value="${escapeHtml(g.nome)}" placeholder="Nome do grupo"
                data-acao="editar-nome-grupo" data-mat="${mat.id}" data-grupo="${g.id}">
              <input type="number" step="5" min="1" max="100" value="${g.peso}" title="Peso do grupo (%)"
                data-acao="editar-peso-grupo" data-mat="${mat.id}" data-grupo="${g.id}">
              <span class="grupo-submedia-pill" title="Sub-média do grupo">
                Méd: ${g.subMedia !== null ? g.subMedia.toFixed(2) : '—'}
              </span>
              ${gruposMat.length > 1
                ? `<button type="button" class="btn-del" data-acao="del-grupo" data-mat="${mat.id}" data-grupo="${g.id}" title="Remover grupo">×</button>`
                : '<span></span>'}
            </div>
          `).join('')}
        </div>
      ` : '';

      const linhasProvasHtml = sit.itens.map((item) => {
        const valAtual = notasFonte[item.id] ?? '';
        const pesoAtual = mat.pesos?.[item.id] ?? 1;
        return `
          <div class="nota-linha">
            <div class="nota-prova-info">
              <span class="badge-prova">${escapeHtml(item.nome)}</span>
              ${item.substituidaPorVR ? `<span class="tag-substituida" title="Nota substituída pela VR">VR (${item.nota.toFixed(1)})</span>` : ''}
            </div>
            <div class="nota-campos">
              ${mat.tipoMedia === 'grupos' && gruposMat.length > 0 ? `
                <select class="select-grupo-prova" data-acao="editar-grupo-prova" data-mat="${mat.id}" data-prova="${item.id}" title="Grupo desta avaliação">
                  ${gruposMat.map((g) => `<option value="${g.id}" ${item.grupoId === g.id ? 'selected' : ''}>${escapeHtml(g.nome)}</option>`).join('')}
                </select>
              ` : ''}
              <label>Nota:
                <input type="number" class="input-nota" step="0.1" min="0" max="10"
                  value="${valAtual}" placeholder="—"
                  data-acao="editar-nota" data-mat="${mat.id}" data-prova="${item.id}">
              </label>
              ${mat.tipoMedia === 'ponderada' ? `
                <label>Peso:
                  <input type="number" class="input-peso" step="0.5" min="0.5" max="20"
                    value="${pesoAtual}"
                    data-acao="editar-peso" data-mat="${mat.id}" data-prova="${item.id}">
                </label>
              ` : ''}
            </div>
          </div>
        `;
      }).join('');

      return `
        <div class="nota-card ${emSimulacao ? 'modo-simulacao' : ''}" style="--mat-cor: ${escapeHtml(mat.cor || '#3b5bfd')}">
          <div class="nota-card-topo">
            <span class="nota-materia-nome" title="${escapeHtml(mat.nome)}">${escapeHtml(mat.nome)}</span>
            <div class="nota-topo-controles">
              <button type="button" class="btn-simular ${emSimulacao ? 'ativo' : ''}" data-acao="toggle-simular" data-mat="${mat.id}" title="Simular cenários de notas sem alterar os valores oficiais">
                🧪 ${emSimulacao ? 'Simulando' : 'Simular'}
              </button>
              <select class="select-tipo-media" data-acao="tipo-media" data-mat="${mat.id}">
                <option value="simples" ${(!mat.tipoMedia || mat.tipoMedia === 'simples') ? 'selected' : ''}>Simples</option>
                <option value="ponderada" ${mat.tipoMedia === 'ponderada' ? 'selected' : ''}>Ponderada</option>
                <option value="grupos" ${mat.tipoMedia === 'grupos' ? 'selected' : ''}>Grupos (Teoria/Lab)</option>
              </select>
            </div>
          </div>
          ${gruposEditorHtml}

          ${emSimulacao ? `
            <div class="simulacao-banner">
              <span>🧪 Modo "E se?" (notas hipotéticas)</span>
              <div style="display:flex; gap:4px;">
                <button type="button" class="btn-mini" data-acao="aplicar-simular" data-mat="${mat.id}">Aplicar</button>
                <button type="button" class="btn-mini" data-acao="sair-simular" data-mat="${mat.id}">Sair</button>
              </div>
            </div>
          ` : ''}

          <div class="nota-lista-provas">
            ${linhasProvasHtml || '<span class="texto-vazio">Nenhuma prova cadastrada nesta matéria.</span>'}
          </div>

          ${sit.itens.length > 0 ? `
            <div class="vr-vs-box">
              <div class="nota-linha">
                <div class="nota-prova-info">
                  <span class="badge-vr">VR</span>
                  <label class="check-melhora">
                    <input type="checkbox" ${mat.vrMelhoraMenor ? 'checked' : ''} data-acao="vr-melhora" data-mat="${mat.id}">
                    <span>Melhora menor</span>
                  </label>
                </div>
                <div class="nota-campos">
                  <input type="number" class="input-nota" step="0.1" min="0" max="10"
                    value="${vrFonte}" placeholder="—"
                    data-acao="editar-vr" data-mat="${mat.id}">
                </div>
              </div>

              ${(sit.precisaVS || vsFonte !== '') ? `
                <div class="nota-linha destaque-vs">
                  <div class="nota-prova-info">
                    <span class="badge-vs">VS (Final)</span>
                  </div>
                  <div class="nota-campos">
                    <input type="number" class="input-nota" step="0.1" min="0" max="10"
                      value="${vsFonte}" placeholder="—"
                      data-acao="editar-vs" data-mat="${mat.id}">
                  </div>
                </div>
              ` : ''}
            </div>
          ` : ''}

          ${sit.previsao ? `
            <div class="previsao-box ${sit.previsao.tipo === 'normal' ? '' : sit.previsao.tipo}">
              ${sit.previsao.texto}
            </div>
          ` : ''}

          <div class="nota-rodape">
            <span class="media-valor">Média: ${sit.mediaFinal !== null ? sit.mediaFinal.toFixed(2) : '—'}</span>
            <span class="badge-status ${sit.statusClasse}">${sit.status}</span>
          </div>
        </div>
      `;
    }).join('');

    if (focoInfo) {
      const seletor = focoInfo.prova
        ? `[data-acao="${focoInfo.acao}"][data-mat="${focoInfo.mat}"][data-prova="${focoInfo.prova}"]`
        : `[data-acao="${focoInfo.acao}"][data-mat="${focoInfo.mat}"]`;
      const alvo = container.querySelector(seletor);
      if (alvo) {
        alvo.focus();
        if (typeof focoInfo.selStart === 'number') {
          try { alvo.setSelectionRange(focoInfo.selStart, focoInfo.selEnd); } catch {}
        }
      }
    }
  }

  // KANBAN & SELECTS
  function renderizarSelectsMaterias() {
    const matsPeriodo = state.materias.filter((m) => Number(m.periodo) === Number(state.periodoAtivo));

    const selTarefa = document.getElementById('select-materia-tarefa');
    const selFiltroKanban = document.getElementById('filtro-materia-kanban');
    const selPomo = document.getElementById('pomo-materia-select');
    const selEstudosMat = document.getElementById('estudos-filtro-materia');

    const prevTarefa = selTarefa.value;
    const prevFiltro = selFiltroKanban.value;
    const prevPomo = selPomo.value;

    selTarefa.innerHTML = '<option value="">Matéria (opcional)</option>';
    selFiltroKanban.innerHTML = '<option value="todas">Todas as matérias</option>';
    selPomo.innerHTML = '<option value="">Geral</option>';

    matsPeriodo.forEach((m) => {
      [selTarefa, selFiltroKanban, selPomo].forEach((sel) => {
        const opt = document.createElement('option');
        opt.value = m.id;
        opt.textContent = m.nome;
        sel.appendChild(opt);
      });
    });

    if ([...selTarefa.options].some((o) => o.value === prevTarefa)) selTarefa.value = prevTarefa;
    if ([...selFiltroKanban.options].some((o) => o.value === prevFiltro)) selFiltroKanban.value = prevFiltro;
    if ([...selPomo.options].some((o) => o.value === prevPomo)) selPomo.value = prevPomo;

    const perEstudos = Number(document.getElementById('estudos-filtro-periodo').value) || state.periodoAtivo;
    const matsEstudos = state.materias.filter((m) => Number(m.periodo) === perEstudos);
    const prevEstMat = selEstudosMat.value;
    selEstudosMat.innerHTML = '<option value="todas">Todas as matérias</option>';
    matsEstudos.forEach((m) => {
      const opt = document.createElement('option');
      opt.value = m.id;
      opt.textContent = m.nome;
      selEstudosMat.appendChild(opt);
    });
    if ([...selEstudosMat.options].some((o) => o.value === prevEstMat)) selEstudosMat.value = prevEstMat;
  }

  function renderizarKanban() {
    const filtroMat = document.getElementById('filtro-materia-kanban').value;
    const criterioOrdem = document.getElementById('ordenar-kanban')?.value || 'manual';
    const listas = {
      fazer: document.getElementById('lista-fazer'),
      andamento: document.getElementById('lista-andamento'),
      concluida: document.getElementById('lista-concluida')
    };

    Object.values(listas).forEach((el) => { el.innerHTML = ''; });
    const contadores = { fazer: 0, andamento: 0, concluida: 0 };

    const pesoPrio = { alta: 1, media: 2, baixa: 3 };
    const labelPrio = {
      alta: '🔴 Alta',
      media: '🟡 Média',
      baixa: '🟢 Baixa'
    };

    const tarefasFiltradas = state.tarefas
      .filter((t) => {
        if (filtroMat !== 'todas' && t.materiaId !== filtroMat) return false;
        return true;
      })
      .sort((a, b) => {
        if (criterioOrdem === 'prazo') {
          const pa = a.prazo || '9999-12-31';
          const pb = b.prazo || '9999-12-31';
          if (pa !== pb) return pa.localeCompare(pb);
          return (pesoPrio[a.prioridade || 'media'] || 2) - (pesoPrio[b.prioridade || 'media'] || 2);
        }
        if (criterioOrdem === 'prioridade') {
          const diffP = (pesoPrio[a.prioridade || 'media'] || 2) - (pesoPrio[b.prioridade || 'media'] || 2);
          if (diffP !== 0) return diffP;
          return (a.prazo || '9999-12-31').localeCompare(b.prazo || '9999-12-31');
        }
        return 0;
      });

    tarefasFiltradas.forEach((t) => {
      const status = listas[t.status] ? t.status : 'fazer';
      contadores[status]++;

      const mat = state.materias.find((m) => m.id === t.materiaId);
      const corMat = mat?.cor || '';
      const prio = t.prioridade || 'media';
      const prioHtml = `<span class="tag-prioridade prio-${prio}">${labelPrio[prio] || labelPrio.media}</span>`;

      let prazoHtml = '';
      if (t.prazo) {
        const diff = diferencaDiasHoje(t.prazo);
        const cls = t.status !== 'concluida' && diff < 0 ? 'atrasada' : (t.status !== 'concluida' && diff === 0 ? 'hoje' : '');
        prazoHtml = `<span class="tag-prazo ${cls}">📅 ${formatarDataCurtaBR(t.prazo)}</span>`;
      }

      const subs = t.subtarefas || [];
      const feitas = subs.filter((s) => s.feita).length;
      const checkBadge = subs.length > 0
        ? `<span class="tag-checklist-count ${feitas === subs.length ? 'tudo-feito' : ''}">☑️ ${feitas}/${subs.length}</span>`
        : '';

      const subsHtml = subs.length > 0 ? `
        <ul class="card-subtarefas">
          ${subs.map((s) => `
            <li class="card-subtarefa-item ${s.feita ? 'feita' : ''}">
              <input type="checkbox" ${s.feita ? 'checked' : ''} data-acao="toggle-subtarefa" data-tarefa="${t.id}" data-sub="${s.id}">
              <span>${escapeHtml(s.texto)}</span>
            </li>
          `).join('')}
        </ul>
      ` : '';

      const card = document.createElement('div');
      card.className = `tarefa-card ${status === 'concluida' ? 'concluida' : ''}`;
      card.draggable = true;
      if (corMat) card.style.setProperty('--mat-cor', corMat);

      card.addEventListener('dragstart', (e) => {
        e.dataTransfer.setData('text/plain', t.id);
      });

      card.innerHTML = `
        <div class="tarefa-tags">
          ${prioHtml}
          ${mat ? `<span class="tag-materia" style="background:${escapeHtml(mat.cor)}22; color:${escapeHtml(mat.cor)}; border:1px solid ${escapeHtml(mat.cor)}55">${escapeHtml(mat.nome)}</span>` : ''}
          ${prazoHtml}
          ${checkBadge}
        </div>
        <div class="tarefa-titulo" data-acao="editar-tarefa" data-tarefa="${t.id}">${escapeHtml(t.titulo)}</div>
        ${subsHtml}
        <div class="tarefa-acoes">
          <div class="tarefa-acoes-dir">
            ${status !== 'fazer' ? `<button type="button" class="btn-mini" data-acao="mover-tarefa" data-tarefa="${t.id}" data-destino="${status === 'concluida' ? 'andamento' : 'fazer'}" title="Voltar etapa">◀</button>` : ''}
            ${status !== 'concluida' ? `<button type="button" class="btn-mini" data-acao="mover-tarefa" data-tarefa="${t.id}" data-destino="${status === 'fazer' ? 'andamento' : 'concluida'}" title="Avançar etapa">▶</button>` : ''}
          </div>
          <div class="tarefa-acoes-dir">
            <button type="button" class="btn-mini" data-acao="editar-tarefa" data-tarefa="${t.id}" title="Editar tarefa e checklist">✎</button>
            <button type="button" class="btn-del" data-acao="del-tarefa" data-tarefa="${t.id}" title="Excluir tarefa">×</button>
          </div>
        </div>
      `;
      listas[status].appendChild(card);
    });

    document.getElementById('count-fazer').textContent = contadores.fazer;
    document.getElementById('count-andamento').textContent = contadores.andamento;
    document.getElementById('count-concluida').textContent = contadores.concluida;
  }

  // QUADRO DE HORÁRIOS & CALENDÁRIO
  function renderizarHorarios() {
    const theadRow = document.querySelector('#cabecalho-horarios tr');
    const tbody = document.getElementById('corpo-horarios');
    const diasAtivos = getDiasSemanaAtivos();
    const diaHojeIdx = new Date().getDay();
    const mapaDiaHoje = { 1: 'seg', 2: 'ter', 3: 'qua', 4: 'qui', 5: 'sex', 6: 'sab' };
    const diaHojeKey = mapaDiaHoje[diaHojeIdx] || '';

    if (theadRow) {
      theadRow.innerHTML = `
        <th>Horário</th>
        ${diasAtivos.map((d) => `<th data-dia="${d}" class="${d === diaHojeKey ? 'dia-hoje' : ''}">${NOMES_DIAS[d]}</th>`).join('')}
        <th></th>
      `;
    }

    if (!state.horariosPorPeriodo[state.periodoAtivo]) {
      state.horariosPorPeriodo[state.periodoAtivo] = [
        { id: gerarId('hor'), hora: '08:00 - 10:00', seg: '', ter: '', qua: '', qui: '', sex: '', sab: '' }
      ];
    }

    const linhas = state.horariosPorPeriodo[state.periodoAtivo];
    const matsPeriodo = state.materias.filter((m) => Number(m.periodo) === Number(state.periodoAtivo));

    tbody.innerHTML = linhas.map((linha) => {
      const tdsDias = diasAtivos.map((dia) => {
        const matSelId = linha[dia] || '';
        const matObj = matsPeriodo.find((m) => m.id === matSelId);
        const cor = matObj?.cor || '';
        const opcoes = ['<option value="">—</option>']
          .concat(matsPeriodo.map((m) => `<option value="${m.id}" ${m.id === matSelId ? 'selected' : ''}>${escapeHtml(m.nome)}</option>`))
          .join('');

        return `
          <td class="${dia === diaHojeKey ? 'dia-hoje' : ''}">
            <select class="select-horario ${matObj ? 'preenchido' : ''}"
              style="${cor ? `--mat-cor: ${escapeHtml(cor)};` : ''}"
              data-acao="horario-celula" data-linha="${linha.id}" data-dia="${dia}">
              ${opcoes}
            </select>
            ${matObj?.sala ? `<span class="sala-horario" title="${escapeHtml(matObj.sala)}">${escapeHtml(matObj.sala)}</span>` : ''}
          </td>
        `;
      }).join('');

      const horaAtual = String(linha.hora || '08:00 - 09:00').trim();
      const ehPredefinida = FAIXAS_HORARIO_1H.includes(horaAtual) || FAIXAS_HORARIO_2H.includes(horaAtual);

      const celulaHoraHtml = linha._editandoCustom
        ? `<input type="text" class="input-hora-custom" value="${escapeHtml(horaAtual)}" placeholder="Ex: 07:30 - 09:10" data-acao="horario-hora-custom" data-linha="${linha.id}">`
        : `<select class="select-faixa-horario" data-acao="horario-hora-select" data-linha="${linha.id}" title="Selecione uma faixa de horário pré-definida">
            ${!ehPredefinida ? `<option value="${escapeHtml(horaAtual)}" selected>${escapeHtml(horaAtual)}</option>` : ''}
            <optgroup label="Aulas de 1 em 1 hora">
              ${FAIXAS_HORARIO_1H.map((f) => `<option value="${f}" ${f === horaAtual ? 'selected' : ''}>${f}</option>`).join('')}
            </optgroup>
            <optgroup label="Blocos de 2 horas">
              ${FAIXAS_HORARIO_2H.map((f) => `<option value="${f}" ${f === horaAtual ? 'selected' : ''}>${f}</option>`).join('')}
            </optgroup>
            <optgroup label="Outro">
              <option value="__custom__">✏️ Digitar horário...</option>
            </optgroup>
          </select>`;

      return `
        <tr>
          <td>${celulaHoraHtml}</td>
          ${tdsDias}
          <td><button type="button" class="btn-del" data-acao="del-linha-horario" data-linha="${linha.id}" title="Remover linha">×</button></td>
        </tr>
      `;
    }).join('');

    const inputCustomAtivo = tbody.querySelector('.input-hora-custom');
    if (inputCustomAtivo) {
      inputCustomAtivo.focus();
      inputCustomAtivo.select();
    }
  }

  function calcularProximaFaixaHorario(linhas) {
    if (!Array.isArray(linhas) || linhas.length === 0) return '08:00 - 09:00';
    const ultima = linhas[linhas.length - 1];
    const intervalo = parseIntervaloMinutos(ultima?.hora, 60);
    if (!intervalo) return '08:00 - 09:00';

    const duracao = Math.max(30, intervalo.fim - intervalo.inicio);
    let proxIni = intervalo.fim;
    if (proxIni === 12 * 60 && duracao === 60) proxIni = 13 * 60;
    if (proxIni >= 23 * 60) return '08:00 - 09:00';
    const proxFim = Math.min(23 * 60 + 50, proxIni + duracao);
    return `${formatarMinutosHHMM(proxIni)} - ${formatarMinutosHHMM(proxFim)}`;
  }

  function coletarEventosCalendario() {
    const eventos = [];
    state.materias.forEach((mat) => {
      (mat.provas || []).forEach((p) => {
        if (p.data) {
          eventos.push({
            data: p.data,
            tipo: 'prova',
            titulo: `${p.nome} • ${mat.nome}`,
            subtitulo: mat.sala ? `Sala: ${mat.sala}` : `${mat.periodo}º Período`,
            cor: mat.cor || '#e11d48'
          });
        }
      });
      if (mat.dataVR) {
        eventos.push({
          data: mat.dataVR,
          tipo: 'prova',
          titulo: `VR • ${mat.nome}`,
          subtitulo: mat.sala ? `Sala: ${mat.sala}` : `${mat.periodo}º Período`,
          cor: mat.cor || '#2563eb'
        });
      }
      if (mat.dataVS) {
        eventos.push({
          data: mat.dataVS,
          tipo: 'prova',
          titulo: `VS • ${mat.nome}`,
          subtitulo: mat.sala ? `Sala: ${mat.sala}` : `${mat.periodo}º Período`,
          cor: mat.cor || '#d97706'
        });
      }
    });

    state.tarefas.forEach((t) => {
      if (t.prazo && t.status !== 'concluida') {
        const mat = state.materias.find((m) => m.id === t.materiaId);
        eventos.push({
          data: t.prazo,
          tipo: 'trabalho',
          titulo: `Entrega: ${t.titulo}`,
          subtitulo: mat ? mat.nome : 'Tarefa Kanban',
          cor: mat?.cor || '#2563eb'
        });
      }
    });

    return eventos.sort((a, b) => a.data.localeCompare(b.data));
  }

  function renderizarCalendario() {
    const mesNome = new Date(calAno, calMes, 1).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
    document.getElementById('cal-mes-ano').textContent = mesNome;

    const grid = document.getElementById('cal-grid');
    grid.innerHTML = '';

    const primeiroDiaSemana = new Date(calAno, calMes, 1).getDay();
    const diasNoMes = new Date(calAno, calMes + 1, 0).getDate();
    const hojeStr = hojeISO();
    const todosEventos = coletarEventosCalendario();

    for (let i = 0; i < primeiroDiaSemana; i++) {
      const vazio = document.createElement('div');
      vazio.className = 'cal-dia vazio';
      grid.appendChild(vazio);
    }

    for (let dia = 1; dia <= diasNoMes; dia++) {
      const iso = `${calAno}-${String(calMes + 1).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
      const evsDia = todosEventos.filter((e) => e.data === iso);

      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = 'cal-dia';
      if (iso === hojeStr) cell.classList.add('hoje');
      if (iso === calDiaSelecionado) cell.classList.add('selecionado');

      const dotsHtml = evsDia.slice(0, 4).map((e) =>
        `<i class="dot ${e.tipo === 'prova' ? 'dot-prova' : 'dot-trabalho'}" style="background:${escapeHtml(e.cor)}"></i>`
      ).join('');

      cell.innerHTML = `<span>${dia}</span><div class="cal-dots">${dotsHtml}</div>`;
      cell.addEventListener('click', () => {
        calDiaSelecionado = calDiaSelecionado === iso ? null : iso;
        renderizarCalendario();
      });
      grid.appendChild(cell);
    }

    const listaEl = document.getElementById('cal-eventos-dia');
    const btnProx = document.getElementById('btn-ver-proximos');

    if (calDiaSelecionado) {
      btnProx.style.display = 'inline';
      const evs = todosEventos.filter((e) => e.data === calDiaSelecionado);
      listaEl.innerHTML = `<div class="lista-titulo-mini">Eventos em ${formatarDataBR(calDiaSelecionado)}</div>` +
        (evs.length === 0
          ? '<span class="texto-vazio">Nenhum evento neste dia.</span>'
          : evs.map((e) => `
              <div class="evento-item ${e.tipo === 'prova' ? 'evento-prova' : 'evento-trabalho'}">
                <span>${escapeHtml(e.titulo)}</span>
                <small>${escapeHtml(e.subtitulo)}</small>
              </div>
            `).join(''));
    } else {
      btnProx.style.display = 'none';
      const proximos = todosEventos.filter((e) => {
        const d = diferencaDiasHoje(e.data);
        return d !== null && d >= 0 && d <= 21;
      });
      listaEl.innerHTML = `<div class="lista-titulo-mini">Próximas Avaliações e Entregas</div>` +
        (proximos.length === 0
          ? '<span class="texto-vazio">Nenhuma prova ou entrega nos próximos 21 dias.</span>'
          : proximos.map((e) => {
              const d = diferencaDiasHoje(e.data);
              const dTxt = d === 0 ? 'Hoje' : d === 1 ? 'Amanhã' : `em ${d}d`;
              return `
                <div class="evento-item ${e.tipo === 'prova' ? 'evento-prova' : 'evento-trabalho'}">
                  <span>${escapeHtml(e.titulo)}</span>
                  <small>${formatarDataCurtaBR(e.data)} (${dTxt})</small>
                </div>
              `;
            }).join(''));
    }
  }

  function exportarCalendarioICS() {
    const eventos = coletarEventosCalendario();
    if (eventos.length === 0) {
      mostrarToast('Nenhuma prova ou entrega com data cadastrada para exportar.');
      return;
    }

    const agoraStamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    const linhas = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Painel de Estudos//Agenda Academica//PT-BR',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH'
    ];

    eventos.forEach((ev, idx) => {
      const dataLimpa = ev.data.replace(/-/g, '');
      const [a, m, d] = ev.data.split('-').map(Number);
      const dtFimObj = new Date(a, m - 1, d + 1);
      const dataFim = `${dtFimObj.getFullYear()}${String(dtFimObj.getMonth() + 1).padStart(2, '0')}${String(dtFimObj.getDate()).padStart(2, '0')}`;

      linhas.push(
        'BEGIN:VEVENT',
        `UID:estudos-${dataLimpa}-${idx}@painelestudos`,
        `DTSTAMP:${agoraStamp}`,
        `DTSTART;VALUE=DATE:${dataLimpa}`,
        `DTEND;VALUE=DATE:${dataFim}`,
        `SUMMARY:${ev.titulo.replace(/[,;]/g, ' ')}`,
        `DESCRIPTION:${ev.subtitulo.replace(/[,;]/g, ' ')}`,
        'BEGIN:VALARM',
        'TRIGGER:-P1D',
        'ACTION:DISPLAY',
        `DESCRIPTION:Lembrete: ${ev.titulo}`,
        'END:VALARM',
        'END:VEVENT'
      );
    });

    linhas.push('END:VCALENDAR');
    baixarArquivoTexto('agenda-provas-estudos.ics', linhas.join('\r\n'), 'text/calendar;charset=utf-8');
    mostrarToast(`📅 Arquivo .ics gerado com ${eventos.length} evento(s)!`);
  }

  // ABA 2: ESTUDOS & FLASHCARDS
  function renderizarAbaEstudos() {
    const periodoSel = Number(document.getElementById('estudos-filtro-periodo').value) || state.periodoAtivo;
    const matFiltro = document.getElementById('estudos-filtro-materia').value || 'todas';
    const statusFiltro = document.getElementById('estudos-filtro-status').value || 'todos';

    const pendenciasRev = listarPendenciasRevisaoEspacada(periodoSel);
    const bannerRev = document.getElementById('alerta-revisao-espacada');
    if (pendenciasRev.length > 0) {
      bannerRev.hidden = false;
      bannerRev.innerHTML = `
        <div>
          <strong>🔔 Revisão Espaçada Pendente (${pendenciasRev.length}):</strong>
          ${pendenciasRev.slice(0, 3).map((p) => `${escapeHtml(p.topico.texto)} (${escapeHtml(p.mat.nome)} - ${p.rev.tipo})`).join(' • ')}
          ${pendenciasRev.length > 3 ? ` e mais ${pendenciasRev.length - 3}...` : ''}
        </div>
        <button type="button" class="btn-secundario" id="btn-filtrar-revisoes-banner">Ver tópicos para revisar</button>
      `;
      document.getElementById('btn-filtrar-revisoes-banner')?.addEventListener('click', () => {
        document.getElementById('estudos-filtro-status').value = 'revisao';
        renderizarAbaEstudos();
      });
    } else {
      bannerRev.hidden = true;
    }

    const matsPeriodo = state.materias.filter((m) => Number(m.periodo) === periodoSel);
    const matsExibidas = matsPeriodo.filter((m) => matFiltro === 'todas' || m.id === matFiltro);
    const linksCard = document.getElementById('central-links-estudos');

    if (matsExibidas.length === 0) {
      linksCard.innerHTML = '<p class="texto-vazio">Nenhuma matéria encontrada neste período para exibir links.</p>';
    } else {
      linksCard.innerHTML = `
        <div class="painel-header" style="margin-bottom:4px;">
          <h3 style="font-size:0.92rem;">🔗 Central de Links e Materiais por Matéria</h3>
        </div>
        <div class="links-estudos-grid">
          ${matsExibidas.map((mat) => `
            <div class="links-materia-box" style="--mat-cor: ${escapeHtml(mat.cor || '#3b5bfd')}">
              <strong style="font-size:0.83rem;">${escapeHtml(mat.nome)}</strong>
              <div class="materia-links-lista">
                ${(mat.links || []).length === 0
                  ? '<span class="texto-vazio" style="font-size:0.74rem;">Sem links salvos.</span>'
                  : (mat.links || []).map((lk) => `
                      <span class="link-chip">
                        <a href="${escapeHtml(sanitizarUrl(lk.url))}" target="_blank" rel="noopener noreferrer">🔗 ${escapeHtml(lk.titulo)}</a>
                        <button type="button" class="btn-del" data-acao="del-link" data-mat="${mat.id}" data-link="${lk.id}">×</button>
                      </span>
                    `).join('')}
              </div>
              <form class="form-link-mini" data-form="add-link" data-mat="${mat.id}">
                <input type="text" name="titulo" placeholder="Ex: Classroom / Drive" required>
                <input type="text" name="url" placeholder="https://..." required>
                <button type="submit" class="btn-primario" style="padding:4px 8px; font-size:0.75rem;">+ Link</button>
              </form>
            </div>
          `).join('')}
        </div>
      `;
    }

    const gridProvas = document.getElementById('lista-provas-estudo');
    const cardsProvas = [];

    matsExibidas.forEach((mat) => {
      (mat.provas || []).forEach((prova) => {
        const topicosOrig = prova.topicos || [];
        const totalTop = topicosOrig.length;
        const estudadosTop = topicosOrig.filter((t) => t.estudado).length;
        const pct = totalTop > 0 ? Math.round((estudadosTop / totalTop) * 100) : 0;

        const topicosFiltrados = topicosOrig.filter((t) => {
          if (statusFiltro === 'pendentes') return !t.estudado;
          if (statusFiltro === 'estudados') return t.estudado;
          if (statusFiltro === 'revisao') {
            const rev = verificarStatusRevisaoTopico(t);
            return Boolean(rev && rev.precisa);
          }
          return true;
        });

        const dias = diferencaDiasHoje(prova.data);
        const diasStr = dias === null ? '' : dias === 0 ? 'Hoje!' : dias > 0 ? `em ${dias} dia(s)` : `há ${Math.abs(dias)} dia(s)`;

        const fcs = prova.flashcards || [];
        const idxAtual = Math.min(Math.max(0, flashcardIndicePorProva[prova.id] || 0), Math.max(0, fcs.length - 1));
        flashcardIndicePorProva[prova.id] = idxAtual;
        const mostrandoVerso = Boolean(flashcardVersoPorProva[prova.id]);
        const fcAtual = fcs[idxAtual] || null;

        const topicosHtml = topicosFiltrados.map((t) => {
          const rev = verificarStatusRevisaoTopico(t);
          return `
            <li class="item-topico-estudo ${t.estudado ? 'estudado' : ''}">
              <label class="topico-check-label">
                <input type="checkbox" ${t.estudado ? 'checked' : ''} data-acao="toggle-topico" data-mat="${mat.id}" data-prova="${prova.id}" data-topico="${t.id}">
                <div class="topico-conteudo">
                  <span class="topico-texto">${escapeHtml(t.texto)}</span>
                  ${t.obs ? `<span class="topico-obs">📝 ${escapeHtml(t.obs)}</span>` : ''}
                  ${rev ? `
                    <span class="tag-revisao ${rev.precisa ? '' : 'ok'}">
                      ${rev.label}
                      ${rev.precisa ? `<button type="button" class="btn-mini" data-acao="marcar-revisado" data-mat="${mat.id}" data-prova="${prova.id}" data-topico="${t.id}">✓ Revisado</button>` : ''}
                    </span>
                  ` : ''}
                </div>
              </label>
              <button type="button" class="btn-del" data-acao="del-topico" data-mat="${mat.id}" data-prova="${prova.id}" data-topico="${t.id}">×</button>
            </li>
          `;
        }).join('');

        cardsProvas.push(`
          <article class="estudo-prova-card" style="--mat-cor: ${escapeHtml(mat.cor || '#3b5bfd')}">
            <div class="estudo-card-topo">
              <div>
                <div class="estudo-card-titulo">
                  <span class="badge-prova">${escapeHtml(prova.nome)}</span>
                  ${escapeHtml(mat.nome)}
                </div>
                <div class="estudo-card-sub">
                  📅 ${formatarDataBR(prova.data)} ${diasStr ? `(${diasStr})` : ''} ${mat.sala ? `• 📍 ${escapeHtml(mat.sala)}` : ''}
                </div>
              </div>
              <span class="pill-contador ${pct === 100 && totalTop > 0 ? 'aprovado' : ''}">${pct}%</span>
            </div>

            <div class="estudo-progresso-wrap">
              <div class="estudo-progresso-info">
                <span>Tópicos estudados</span>
                <span>${estudadosTop} de ${totalTop}</span>
              </div>
              <div class="barra-faltas-bg">
                <div class="barra-faltas-fill" style="width:${pct}%"></div>
              </div>
            </div>

            <form class="form-topico-estudo" data-form="add-topico" data-mat="${mat.id}" data-prova="${prova.id}">
              <div class="form-topico-linha">
                <input type="text" name="texto" placeholder="Tópico da prova (ex: Integrais por partes)" required>
                <button type="submit" class="btn-primario">+ Tópico</button>
              </div>
              <input type="text" name="obs" placeholder="Observação opcional (ex: Cap. 5 do Stewart, lista 3)">
            </form>

            <ul class="lista-topicos-estudo">
              ${topicosHtml || '<li class="texto-vazio">Nenhum tópico nesta visualização.</li>'}
            </ul>

            <div class="flashcards-secao">
              <div class="flashcards-topo">
                <span>🃏 Flashcards de Revisão Rápida (${fcs.length})</span>
              </div>

              ${fcAtual ? `
                <div class="flashcard-palco ${mostrandoVerso ? 'verso' : ''}" data-acao="virar-flashcard" data-prova="${prova.id}" title="Clique para virar o cartão">
                  <span class="flashcard-lado-tag">${mostrandoVerso ? '💡 Resposta (Verso)' : '❓ Pergunta / Fórmula (Frente)'}</span>
                  <div class="flashcard-texto">${escapeHtml(mostrandoVerso ? fcAtual.verso : fcAtual.frente)}</div>
                  <small class="texto-vazio" style="font-size:0.68rem;">(Clique no cartão para virar)</small>
                </div>
                <div class="flashcard-nav">
                  <button type="button" class="btn-mini" data-acao="fc-prev" data-prova="${prova.id}">◀ Ant.</button>
                  <span>Cartão ${idxAtual + 1} de ${fcs.length}</span>
                  <div style="display:flex; gap:4px;">
                    <button type="button" class="btn-mini" data-acao="fc-next" data-prova="${prova.id}">Próx. ▶</button>
                    <button type="button" class="btn-del" data-acao="del-flashcard" data-mat="${mat.id}" data-prova="${prova.id}" data-fc="${fcAtual.id}" title="Excluir flashcard">×</button>
                  </div>
                </div>
              ` : '<p class="texto-vazio" style="font-size:0.75rem;">Crie cartões de Frente/Verso para testar fórmulas e conceitos antes da prova.</p>'}

              <form class="form-topico-estudo" data-form="add-flashcard" data-mat="${mat.id}" data-prova="${prova.id}">
                <div class="form-topico-linha">
                  <input type="text" name="frente" placeholder="Frente (Pergunta / Fórmula)" required>
                  <input type="text" name="verso" placeholder="Verso (Resposta)" required>
                  <button type="submit" class="btn-secundario">+ Card</button>
                </div>
              </form>
            </div>
          </article>
        `);
      });
    });

    gridProvas.innerHTML = cardsProvas.length > 0
      ? cardsProvas.join('')
      : '<div class="painel"><p class="texto-vazio">Nenhuma prova cadastrada neste período. Cadastre provas nas matérias do Painel Geral para montar seu roteiro de estudos e flashcards.</p></div>';
  }

  // ABA 3: CURSO
  function renderizarAbaCurso() {
    const chTotalCurso = Math.max(200, Number(state.config.cursoCH) || 3600);
    const inputCH = document.getElementById('input-curso-ch-total');
    if (inputCH) inputCH.value = chTotalCurso;

    const crGeral = calcularCRGeral();
    let aprovadas = 0;
    let chCumprida = 0;
    const totalMaterias = state.materias.length;

    state.materias.forEach((m) => {
      const sit = calcularSituacaoMateria(m);
      if (sit.status.startsWith('Aprovado')) {
        aprovadas++;
        chCumprida += Number(m.cargaHoraria) || 60;
      }
    });

    const pctCurso = Math.min(100, (chCumprida / chTotalCurso) * 100);

    document.getElementById('curso-kpis-grid').innerHTML = `
      <div class="kpi-card">
        <span class="kpi-titulo">CR Geral Acumulado</span>
        <span class="kpi-valor">${crGeral !== null ? crGeral.toFixed(2) : '—'}</span>
        <span class="kpi-sub">Ponderado pela carga horária</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-titulo">Disciplinas Aprovadas</span>
        <span class="kpi-valor">${aprovadas} <small style="font-size:0.9rem; color:var(--text-muted);">/ ${totalMaterias}</small></span>
        <span class="kpi-sub">Total cadastrado no painel</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-titulo">Carga Horária Cumprida</span>
        <span class="kpi-valor">${chCumprida}h</span>
        <span class="kpi-sub">De ${chTotalCurso}h previstas no curso</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-titulo">Conclusão do Curso</span>
        <span class="kpi-valor">${pctCurso.toFixed(1)}%</span>
        <span class="kpi-sub">Faltam ${Math.max(0, chTotalCurso - chCumprida)}h</span>
      </div>
    `;

    document.getElementById('curso-progresso-box').innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <strong>Progresso Geral da Grade Curricular</strong>
        <strong style="color:var(--primary);">${chCumprida}h / ${chTotalCurso}h (${pctCurso.toFixed(1)}%)</strong>
      </div>
      <div class="curso-barra-grande">
        <div class="curso-barra-fill" style="width:${pctCurso}%"></div>
      </div>
    `;

    const qtdPeriodos = Number(state.config.qtdPeriodos) || 10;
    const cardsPer = [];
    for (let p = 1; p <= qtdPeriodos; p++) {
      const matsP = state.materias.filter((m) => Number(m.periodo) === p);
      if (matsP.length === 0) continue;
      const crP = calcularCRPeriodo(p, false);
      const chP = matsP.reduce((acc, m) => acc + (Number(m.cargaHoraria) || 60), 0);
      const aprP = matsP.filter((m) => calcularSituacaoMateria(m).status.startsWith('Aprovado')).length;

      cardsPer.push(`
        <div class="curso-periodo-mini-card">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <strong>${p}º Período</strong>
            <span class="pill-contador">${crP !== null ? `CR ${crP.toFixed(2)}` : 'Sem notas'}</span>
          </div>
          <span class="texto-vazio">${matsP.length} matéria(s) • ${chP}h totais</span>
          <span class="texto-vazio">Aprovações: <strong>${aprP}/${matsP.length}</strong></span>
        </div>
      `);
    }
    document.getElementById('curso-periodos-grid').innerHTML = cardsPer.join('');

    renderizarGraficoEvolucaoCR(qtdPeriodos);
    renderizarGraficoHorasPorMateria();

    const tbody = document.getElementById('curso-historico-tbody');
    const matsOrdenadas = [...state.materias].sort((a, b) => Number(a.periodo) - Number(b.periodo));

    if (matsOrdenadas.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" class="texto-vazio">Nenhuma disciplina cadastrada ainda.</td></tr>';
      return;
    }

    tbody.innerHTML = matsOrdenadas.map((m) => {
      const sit = calcularSituacaoMateria(m);
      const f25 = calcularFaltas25(m);
      const resumoProvas = sit.itens.map((i) => `${i.nome}: ${i.nota !== null ? i.nota.toFixed(1) : '—'}`).join(' | ') || '—';
      return `
        <tr>
          <td><strong>${m.periodo}º Per.</strong></td>
          <td><span class="cor-bolinha" style="display:inline-block; margin-right:6px; background:${escapeHtml(m.cor)}"></span>${escapeHtml(m.nome)}</td>
          <td>${f25.ch}h</td>
          <td>${f25.faltas}/${f25.limite}${f25.unidade}</td>
          <td>${escapeHtml(resumoProvas)}</td>
          <td><strong>${sit.mediaFinal !== null ? sit.mediaFinal.toFixed(2) : '—'}</strong></td>
          <td><span class="badge-status ${sit.statusClasse}">${sit.status}</span></td>
        </tr>
      `;
    }).join('');
  }

  function renderizarGraficoEvolucaoCR(qtdPeriodos) {
    const container = document.getElementById('grafico-cr-container');
    if (!container) return;

    const pontos = [];
    for (let p = 1; p <= qtdPeriodos; p++) {
      const crP = calcularCRPeriodo(p, false);
      if (crP !== null) {
        pontos.push({ periodo: p, cr: crP });
      }
    }

    if (pontos.length === 0) {
      container.innerHTML = '<p class="texto-vazio">Lance notas nas avaliações para visualizar a curva de evolução do seu CR por período.</p>';
      return;
    }

    const W = 460;
    const H = 205;
    const padL = 36;
    const padR = 24;
    const padT = 24;
    const padB = 30;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const mediaRef = Number(state.config.mediaAprov) || 6.0;

    const getX = (idx) => pontos.length === 1
      ? padL + plotW / 2
      : padL + (idx / (pontos.length - 1)) * plotW;
    const getY = (val) => padT + plotH - (Math.max(0, Math.min(10, val)) / 10) * plotH;

    const gridLines = [0, 2.5, 5, 7.5, 10].map((v) => {
      const y = getY(v);
      return `
        <line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="var(--border)" stroke-width="1" />
        <text x="${padL - 6}" y="${y + 3}" text-anchor="end" font-size="10" fill="var(--text-muted)">${v.toFixed(1)}</text>
      `;
    }).join('');

    const yMeta = getY(mediaRef);
    const metaLine = `
      <line x1="${padL}" y1="${yMeta}" x2="${W - padR}" y2="${yMeta}" stroke="var(--success)" stroke-width="1" stroke-dasharray="4 3" />
      <text x="${W - padR}" y="${yMeta - 4}" text-anchor="end" font-size="9.5" fill="var(--success)">Meta ${mediaRef.toFixed(1)}</text>
    `;

    const coords = pontos.map((pt, idx) => ({
      x: getX(idx),
      y: getY(pt.cr),
      periodo: pt.periodo,
      cr: pt.cr
    }));

    const polyPoints = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
    const areaPoints = pontos.length > 1
      ? `${coords[0].x.toFixed(1)},${(padT + plotH).toFixed(1)} ${polyPoints} ${coords[coords.length - 1].x.toFixed(1)},${(padT + plotH).toFixed(1)}`
      : '';

    const nodesHtml = coords.map((c) => `
      <circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="4.5" fill="var(--primary)" stroke="var(--bg-card)" stroke-width="2" />
      <text x="${c.x.toFixed(1)}" y="${(c.y - 8).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--text)">${c.cr.toFixed(2)}</text>
      <text x="${c.x.toFixed(1)}" y="${H - 8}" text-anchor="middle" font-size="10.5" fill="var(--text-muted)">${c.periodo}º Per.</text>
    `).join('');

    container.innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Gráfico de evolução do CR por período">
        ${gridLines}
        ${metaLine}
        ${areaPoints ? `<polygon points="${areaPoints}" fill="var(--primary)" fill-opacity="0.12" />` : ''}
        ${pontos.length > 1 ? `<polyline fill="none" stroke="var(--primary)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" points="${polyPoints}" />` : ''}
        ${nodesHtml}
      </svg>
    `;
  }

  function renderizarGraficoHorasPorMateria() {
    const container = document.getElementById('grafico-horas-container');
    if (!container) return;

    const mapaTempo = state.tempoPorMateria || {};
    const entradas = Object.entries(mapaTempo)
      .map(([id, mins]) => {
        const m = Number(mins) || 0;
        if (m <= 0) return null;
        if (id === '__geral__') {
          return { nome: 'Estudo Geral', cor: 'var(--primary)', mins: m };
        }
        const mat = state.materias.find((item) => item.id === id);
        return {
          nome: mat ? mat.nome : 'Matéria removida',
          cor: mat?.cor || 'var(--primary)',
          mins: m
        };
      })
      .filter(Boolean)
      .sort((a, b) => b.mins - a.mins)
      .slice(0, 8);

    if (entradas.length === 0) {
      container.innerHTML = '<p class="texto-vazio">Use o Pomodoro ou o Cronômetro livre selecionando uma matéria para registrar suas horas de estudo.</p>';
      return;
    }

    const maxMins = Math.max(...entradas.map((e) => e.mins), 1);
    const W = 460;
    const rowH = 30;
    const padT = 10;
    const padB = 10;
    const labelW = 135;
    const valW = 64;
    const barMaxW = W - labelW - valW - 12;
    const H = padT + padB + entradas.length * rowH;

    const formatarDuracao = (mins) => {
      const h = Math.floor(mins / 60);
      const m = Math.round(mins % 60);
      if (h === 0) return `${m}m`;
      return m > 0 ? `${h}h ${m}m` : `${h}h`;
    };

    const rowsHtml = entradas.map((item, idx) => {
      const y = padT + idx * rowH;
      const bw = Math.max(6, (item.mins / maxMins) * barMaxW);
      const nomeCurto = item.nome.length > 18 ? `${item.nome.slice(0, 17)}…` : item.nome;
      return `
        <text x="${labelW - 8}" y="${y + 18}" text-anchor="end" font-size="11" fill="var(--text)">${escapeHtml(nomeCurto)}</text>
        <rect x="${labelW}" y="${y + 6}" width="${barMaxW}" height="16" rx="5" fill="var(--bg-sub)" />
        <rect x="${labelW}" y="${y + 6}" width="${bw.toFixed(1)}" height="16" rx="5" fill="${escapeHtml(item.cor)}" />
        <text x="${labelW + bw + 6}" y="${y + 18}" font-size="10.5" font-weight="600" fill="var(--text-muted)">${formatarDuracao(item.mins)}</text>
      `;
    }).join('');

    container.innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Gráfico de horas estudadas por matéria">
        ${rowsHtml}
      </svg>
    `;
  }

  // ABA 4: IMPRIMÍVEIS A4
  function renderizarPreviewImpressao() {
    const folha = document.getElementById('folha-impressao-preview');
    if (!folha) return;

    const modelo = document.getElementById('print-modelo').value;
    const periodo = Number(document.getElementById('print-periodo').value) || state.periodoAtivo;
    const orientacao = document.getElementById('print-orientacao').value;
    const incCabecalho = document.getElementById('print-opt-cabecalho').checked;
    const incSalasFaltas = document.getElementById('print-opt-salas-faltas').checked;
    const incObs = document.getElementById('print-opt-obs').checked;
    const incAnotacoes = document.getElementById('print-opt-anotacoes').checked;

    const perWrapper = document.getElementById('print-periodo-wrapper');
    if (perWrapper) {
      perWrapper.style.display = (modelo === 'historico_geral' || modelo === 'lista_tarefas') ? 'none' : 'flex';
    }

    folha.classList.toggle('paisagem', orientacao === 'landscape');
    const stylePage = document.getElementById('print-page-orientation');
    if (stylePage) {
      stylePage.textContent = `@page { size: A4 ${orientacao}; margin: 12mm; }`;
    }

    const nomeAluno = `${state.perfil.nome || ''} ${state.perfil.sobrenome || ''}`.trim();
    const cursoAluno = state.perfil.curso || 'Painel Acadêmico';
    const titulosModelo = {
      ficha_periodo: `Ficha Completa — ${periodo}º Período`,
      horario: `Quadro de Horários Semanal — ${periodo}º Período`,
      boletim_periodo: `Boletim de Notas e Faltas — ${periodo}º Período`,
      historico_geral: 'Histórico Geral de Disciplinas e CR',
      roteiro_estudos: `Roteiro de Provas e Estudos — ${periodo}º Período`,
      lista_tarefas: 'Lista de Tarefas e Entregas (Kanban)'
    };

    let html = '';

    if (incCabecalho) {
      html += `
        <header class="a4-cabecalho">
          <div>
            <h1>${escapeHtml(titulosModelo[modelo] || 'Documento Acadêmico')}</h1>
            <p><strong>Estudante:</strong> ${escapeHtml(nomeAluno)} • <strong>Curso:</strong> ${escapeHtml(cursoAluno)}</p>
          </div>
          <div class="a4-meta-dir">
            <div>Emitido em ${formatarDataBR(hojeISO())}</div>
          </div>
        </header>
      `;
    }

    const gerarBlocoHorario = () => {
      const linhas = state.horariosPorPeriodo[periodo] || [];
      const mats = state.materias.filter((m) => Number(m.periodo) === periodo);
      const diasAtivos = getDiasSemanaAtivos();
      return `
        <section class="a4-secao">
          <h2 class="a4-secao-titulo">⏰ Quadro de Horários (${periodo}º Período)</h2>
          <table class="a4-tabela centralizada">
            <thead>
              <tr>
                <th style="width:15%;">Horário</th>
                ${diasAtivos.map((d) => `<th>${NOMES_DIAS[d]}</th>`).join('')}
              </tr>
            </thead>
            <tbody>
              ${linhas.length === 0 ? `<tr><td colspan="${diasAtivos.length + 1}">Nenhum horário cadastrado.</td></tr>` : linhas.map((l) => `
                <tr>
                  <td><strong>${escapeHtml(l.hora)}</strong></td>
                  ${diasAtivos.map((d) => {
                    const m = mats.find((item) => item.id === l[d]);
                    if (!m) return '<td>—</td>';
                    return `<td><strong>${escapeHtml(m.nome)}</strong>${incSalasFaltas && m.sala ? `<br><small>Sala: ${escapeHtml(m.sala)}</small>` : ''}</td>`;
                  }).join('')}
                </tr>
              `).join('')}
            </tbody>
          </table>
        </section>
      `;
    };

    const gerarBlocoBoletim = (apenasPeriodo = true) => {
      const mats = apenasPeriodo
        ? state.materias.filter((m) => Number(m.periodo) === periodo)
        : [...state.materias].sort((a, b) => Number(a.periodo) - Number(b.periodo));

      const crCalc = apenasPeriodo ? calcularCRPeriodo(periodo, false) : calcularCRGeral();

      return `
        <section class="a4-secao">
          <h2 class="a4-secao-titulo">📊 ${apenasPeriodo ? `Boletim do ${periodo}º Período` : 'Histórico Geral'} (CR: ${crCalc !== null ? crCalc.toFixed(2) : '—'})</h2>
          <table class="a4-tabela">
            <thead>
              <tr>
                ${!apenasPeriodo ? '<th>Per.</th>' : ''}
                <th>Disciplina</th>
                ${incSalasFaltas ? '<th>Sala / CH</th><th>Faltas (25%)</th>' : ''}
                <th>Avaliações</th>
                <th>VR / VS</th>
                <th>Média</th>
                <th>Situação</th>
              </tr>
            </thead>
            <tbody>
              ${mats.length === 0 ? `<tr><td colspan="${incSalasFaltas ? 8 : 6}">Nenhuma disciplina cadastrada.</td></tr>` : mats.map((m) => {
                const sit = calcularSituacaoMateria(m);
                const f25 = calcularFaltas25(m);
                const avs = sit.itens.map((i) => `${i.nome}: ${i.nota !== null ? i.nota.toFixed(1) : '—'}`).join(' | ') || '—';
                const vrVs = [
                  m.notaVR !== '' && m.notaVR !== undefined ? `VR: ${m.notaVR}` : '',
                  m.notaVS !== '' && m.notaVS !== undefined ? `VS: ${m.notaVS}` : ''
                ].filter(Boolean).join(' / ') || '—';

                return `
                  <tr>
                    ${!apenasPeriodo ? `<td>${m.periodo}º</td>` : ''}
                    <td><strong>${escapeHtml(m.nome)}</strong></td>
                    ${incSalasFaltas ? `<td>${escapeHtml(m.sala || '—')} (${f25.ch}h)</td><td>${f25.faltas}/${f25.limite}${f25.unidade}</td>` : ''}
                    <td>${escapeHtml(avs)}</td>
                    <td>${escapeHtml(vrVs)}</td>
                    <td><strong>${sit.mediaFinal !== null ? sit.mediaFinal.toFixed(2) : '—'}</strong></td>
                    <td>${escapeHtml(sit.status)}</td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </section>
      `;
    };

    const gerarBlocoProvasResumo = () => {
      const mats = state.materias.filter((m) => Number(m.periodo) === periodo);
      const linhas = [];
      mats.forEach((m) => {
        (m.provas || []).forEach((p) => {
          linhas.push({ data: p.data, disc: m.nome, av: p.nome, sala: m.sala });
        });
        if (m.dataVR) linhas.push({ data: m.dataVR, disc: m.nome, av: 'VR', sala: m.sala });
        if (m.dataVS) linhas.push({ data: m.dataVS, disc: m.nome, av: 'VS', sala: m.sala });
      });
      linhas.sort((a, b) => (a.data || '9999').localeCompare(b.data || '9999'));

      return `
        <section class="a4-secao">
          <h2 class="a4-secao-titulo">🗓️ Calendário de Avaliações (${periodo}º Período)</h2>
          <table class="a4-tabela">
            <thead>
              <tr>
                <th style="width:16%;">Data</th>
                <th style="width:14%;">Avaliação</th>
                <th>Disciplina</th>
                ${incSalasFaltas ? '<th>Sala</th>' : ''}
              </tr>
            </thead>
            <tbody>
              ${linhas.length === 0 ? `<tr><td colspan="${incSalasFaltas ? 4 : 3}">Nenhuma avaliação cadastrada.</td></tr>` : linhas.map((l) => `
                <tr>
                  <td>${formatarDataBR(l.data)}</td>
                  <td><strong>${escapeHtml(l.av)}</strong></td>
                  <td>${escapeHtml(l.disc)}</td>
                  ${incSalasFaltas ? `<td>${escapeHtml(l.sala || '—')}</td>` : ''}
                </tr>
              `).join('')}
            </tbody>
          </table>
        </section>
      `;
    };

    const gerarBlocoRoteiroEstudos = () => {
      const mats = state.materias.filter((m) => Number(m.periodo) === periodo);
      const blocos = [];
      mats.forEach((m) => {
        (m.provas || []).forEach((p) => {
          const tops = p.topicos || [];
          const fcs = p.flashcards || [];
          blocos.push(`
            <div class="a4-card-estudo">
              <div style="display:flex; justify-content:space-between; border-bottom:1px solid #cbd5e1; padding-bottom:4px;">
                <strong>${escapeHtml(p.nome)} — ${escapeHtml(m.nome)}</strong>
                <span>Data: ${formatarDataBR(p.data)}</span>
              </div>
              <ul class="a4-checklist">
                ${tops.length === 0 ? '<li>☐ Sem tópicos cadastrados</li>' : tops.map((t) => `
                  <li>
                    ${t.estudado ? '☑' : '☐'} <strong>${escapeHtml(t.texto)}</strong>
                    ${incObs && t.obs ? ` — <em>${escapeHtml(t.obs)}</em>` : ''}
                  </li>
                `).join('')}
              </ul>
              ${incObs && fcs.length > 0 ? `
                <div style="margin-top:6px; padding-top:4px; border-top:1px dashed #cbd5e1; font-size:8.5pt;">
                  <strong>Flashcards:</strong>
                  ${fcs.map((fc) => `<div>• <strong>${escapeHtml(fc.frente)}:</strong> ${escapeHtml(fc.verso)}</div>`).join('')}
                </div>
              ` : ''}
            </div>
          `);
        });
      });

      return `
        <section class="a4-secao">
          <h2 class="a4-secao-titulo">📖 Roteiro de Provas e Checklist de Estudos</h2>
          ${blocos.length === 0 ? '<p>Nenhuma prova cadastrada neste período.</p>' : blocos.join('')}
        </section>
      `;
    };

    const gerarBlocoKanban = () => {
      const grupos = [
        { key: 'fazer', titulo: '📌 A Fazer' },
        { key: 'andamento', titulo: '⚡ Em Andamento' },
        { key: 'concluida', titulo: '✅ Concluídas' }
      ];
      return `
        <section class="a4-secao">
          <h2 class="a4-secao-titulo">📋 Lista de Tarefas e Entregas</h2>
          ${grupos.map((g) => {
            const lista = state.tarefas.filter((t) => t.status === g.key);
            return `
              <div class="a4-card-estudo">
                <strong>${g.titulo} (${lista.length})</strong>
                <ul class="a4-checklist">
                  ${lista.length === 0 ? '<li>Nenhuma tarefa nesta coluna.</li>' : lista.map((t) => {
                    const mat = state.materias.find((m) => m.id === t.materiaId);
                    const subs = (t.subtarefas || []).map((s) => `${s.feita ? '☑' : '☐'} ${escapeHtml(s.texto)}`).join(' | ');
                    return `
                      <li>
                        ${t.status === 'concluida' ? '☑' : '☐'} <strong>${escapeHtml(t.titulo)}</strong>
                        ${mat ? ` [${escapeHtml(mat.nome)}]` : ''}
                        ${t.prazo ? ` — Prazo: ${formatarDataBR(t.prazo)}` : ''}
                        ${subs ? `<br><small style="margin-left:14px;">Subtarefas: ${subs}</small>` : ''}
                      </li>
                    `;
                  }).join('')}
                </ul>
              </div>
            `;
          }).join('')}
        </section>
      `;
    };

    if (modelo === 'ficha_periodo') {
      html += gerarBlocoHorario() + gerarBlocoBoletim(true) + gerarBlocoProvasResumo();
    } else if (modelo === 'horario') {
      html += gerarBlocoHorario();
    } else if (modelo === 'boletim_periodo') {
      html += gerarBlocoBoletim(true);
    } else if (modelo === 'historico_geral') {
      html += gerarBlocoBoletim(false);
    } else if (modelo === 'roteiro_estudos') {
      html += gerarBlocoRoteiroEstudos();
    } else if (modelo === 'lista_tarefas') {
      html += gerarBlocoKanban();
    }

    if (incAnotacoes) {
      html += `
        <section class="a4-linhas-anotacoes">
          <h2 class="a4-secao-titulo" style="margin-bottom:6px;">✍️ Anotações</h2>
          <div class="a4-linha-pautada"></div>
          <div class="a4-linha-pautada"></div>
          <div class="a4-linha-pautada"></div>
          <div class="a4-linha-pautada"></div>
        </section>
      `;
    }

    folha.innerHTML = html;
  }

  // POMODORO & CRONÔMETRO LIVRE
  function registrarMinutosEstudo(minutos) {
    const mins = Math.max(1, Math.round(minutos));
    if (state.pomodoroStats.semanaId !== getSemanaISOAtual()) {
      state.pomodoroStats = { semanaId: getSemanaISOAtual(), minutosFocados: 0 };
    }
    state.pomodoroStats.minutosFocados += mins;

    if (!state.tempoPorMateria || typeof state.tempoPorMateria !== 'object') {
      state.tempoPorMateria = {};
    }
    const matId = document.getElementById('pomo-materia-select')?.value || '__geral__';
    const chave = matId || '__geral__';
    state.tempoPorMateria[chave] = (Number(state.tempoPorMateria[chave]) || 0) + mins;

    salvarEstado();
    atualizarPomodoroMetaUI();
    renderizarAbaCurso();

    const matObj = state.materias.find((m) => m.id === chave);
    const nomeDestino = matObj ? matObj.nome : 'Estudo Geral';
    return { mins, nomeDestino };
  }

  function atualizarPomodoroDisplay() {
    const horas = Math.floor(pomoSegundos / 3600);
    const min = Math.floor((pomoSegundos % 3600) / 60);
    const seg = pomoSegundos % 60;
    const textoTempo = horas > 0
      ? `${String(horas).padStart(2, '0')}:${String(min).padStart(2, '0')}:${String(seg).padStart(2, '0')}`
      : `${String(min).padStart(2, '0')}:${String(seg).padStart(2, '0')}`;
    document.getElementById('pomo-display').textContent = textoTempo;

    const box = document.getElementById('pomodoro-widget-box');
    const modoSel = document.getElementById('pomo-modo-select');
    const toggleBtn = document.getElementById('pomo-toggle-btn');
    const salvarBtn = document.getElementById('pomo-salvar-crono-btn');

    box.classList.toggle('rodando', Boolean(pomoIntervalo));
    box.classList.toggle('pausa', pomoModo === 'pausa');
    if (modoSel) modoSel.value = pomoModo;
    toggleBtn.textContent = pomoIntervalo ? '⏸' : '▶';
    if (salvarBtn) {
      salvarBtn.hidden = !(pomoModo === 'cronometro' && pomoSegundos >= 60);
    }
  }

  function atualizarPomodoroMetaUI() {
    if (state.pomodoroStats.semanaId !== getSemanaISOAtual()) {
      state.pomodoroStats = { semanaId: getSemanaISOAtual(), minutosFocados: 0 };
    }
    const horasFeitas = (state.pomodoroStats.minutosFocados || 0) / 60;
    const metaHoras = Math.max(0.5, Number(state.config.metaSemanalHoras) || 10);
    const pct = Math.min(100, (horasFeitas / metaHoras) * 100);

    document.getElementById('pomo-meta-label').textContent = `${horasFeitas.toFixed(1)}h / ${metaHoras}h`;
    document.getElementById('pomo-meta-fill').style.width = `${pct}%`;

    const selMat = document.getElementById('pomo-materia-select');
    const matAcumEl = document.getElementById('pomo-materia-acumulado');
    if (selMat && matAcumEl) {
      const chave = selMat.value || '__geral__';
      const minsMat = Number(state.tempoPorMateria?.[chave]) || 0;
      if (minsMat > 0) {
        const hMat = (minsMat / 60).toFixed(1);
        matAcumEl.textContent = `Na matéria: ${hMat}h • Semana`;
      } else {
        matAcumEl.textContent = 'Meta semanal';
      }
    }
  }

  function tocarAlertaSonoro() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.5);
    } catch {}
  }

  function alternarTimerPomodoro() {
    if (pomoIntervalo) {
      clearInterval(pomoIntervalo);
      pomoIntervalo = null;
      atualizarPomodoroDisplay();
      return;
    }

    pomoIntervalo = setInterval(() => {
      if (pomoModo === 'cronometro') {
        pomoSegundos++;
        atualizarPomodoroDisplay();
        return;
      }

      if (pomoSegundos > 0) {
        pomoSegundos--;
        atualizarPomodoroDisplay();
      } else {
        clearInterval(pomoIntervalo);
        pomoIntervalo = null;
        tocarAlertaSonoro();

        if (pomoModo === 'foco') {
          const minConcluidos = Number(state.config.focoMin) || 25;
          const reg = registrarMinutosEstudo(minConcluidos);
          mostrarToast(`🎉 ${reg.mins} min concluídos e salvos em ${reg.nomeDestino}!`);
          pomoModo = 'pausa';
          pomoSegundos = (Number(state.config.pausaMin) || 5) * 60;
        } else {
          mostrarToast('☕ Pausa encerrada! Pronto para focar.');
          pomoModo = 'foco';
          pomoSegundos = (Number(state.config.focoMin) || 25) * 60;
        }
        atualizarPomodoroDisplay();
      }
    }, 1000);
    atualizarPomodoroDisplay();
  }

  // EXPORTAR / IMPORTAR
  function baixarArquivoTexto(nomeArquivo, conteudo, mime = 'application/json') {
    const blob = new Blob([conteudo], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = nomeArquivo;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function exportarGradeTurma() {
    const per = state.periodoAtivo;
    const matsTurma = state.materias
      .filter((m) => Number(m.periodo) === per)
      .map((m) => ({
        idOriginal: m.id,
        nome: m.nome,
        cor: m.cor,
        sala: m.sala,
        cargaHoraria: m.cargaHoraria,
        horasAula: m.horasAula,
        links: m.links || [],
        dataVR: m.dataVR || '',
        dataVS: m.dataVS || '',
        provas: (m.provas || []).map((p) => ({
          nome: p.nome,
          data: p.data,
          topicos: (p.topicos || []).map((t) => ({ texto: t.texto, obs: t.obs || '' }))
        }))
      }));

    const pacote = {
      tipo: 'grade_turma_painel_estudos',
      versao: 1,
      periodo: per,
      exportadoEm: new Date().toISOString(),
      materias: matsTurma,
      horarios: state.horariosPorPeriodo[per] || []
    };

    baixarArquivoTexto(`grade-turma-${per}-periodo.json`, JSON.stringify(pacote, null, 2));
    mostrarToast('📤 Grade da turma baixada!');
  }

  function exportarBackupCompleto() {
    const pacote = {
      tipo: 'backup_completo_painel_estudos',
      versao: 1,
      exportadoEm: new Date().toISOString(),
      dados: state
    };
    baixarArquivoTexto(`backup-estudos-${hojeISO()}.json`, JSON.stringify(pacote, null, 2));
    mostrarToast('💾 Backup completo salvo!');
  }

  function importarArquivoJSON(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const obj = JSON.parse(e.target.result);
        if (obj.tipo === 'backup_completo_painel_estudos' && obj.dados) {
          state = { ...estadoPadrao(), ...obj.dados };
          salvarEstado();
          renderizarTudo();
          fecharModal('modal-dados');
          mostrarToast('✅ Backup completo restaurado com sucesso!');
        } else if (obj.tipo === 'grade_turma_painel_estudos' && Array.isArray(obj.materias)) {
          const mapaIds = {};
          obj.materias.forEach((m) => {
            const novoId = gerarId('mat');
            mapaIds[m.idOriginal] = novoId;
            state.materias.push({
              id: novoId,
              periodo: state.periodoAtivo,
              nome: m.nome,
              cor: m.cor || '#3b5bfd',
              sala: m.sala || '',
              cargaHoraria: m.cargaHoraria || 60,
              horasAula: m.horasAula || 2,
              faltas: 0,
              fechada: false,
              tipoMedia: 'simples',
              notas: {},
              pesos: {},
              notaVR: '',
              vrMelhoraMenor: true,
              notaVS: '',
              dataVR: m.dataVR || '',
              dataVS: m.dataVS || '',
              links: (m.links || []).map((l) => ({ id: gerarId('lnk'), titulo: l.titulo, url: l.url })),
              provas: (m.provas || []).map((p) => ({
                id: gerarId('prv'),
                nome: p.nome,
                data: p.data || '',
                topicos: (p.topicos || []).map((t) => ({
                  id: gerarId('top'),
                  texto: t.texto,
                  obs: t.obs || '',
                  estudado: false,
                  dataEstudado: null,
                  nivelRevisao: 0
                })),
                flashcards: []
              }))
            });
          });

          if (Array.isArray(obj.horarios) && obj.horarios.length > 0) {
            state.horariosPorPeriodo[state.periodoAtivo] = obj.horarios.map((h) => ({
              id: gerarId('hor'),
              hora: h.hora,
              seg: mapaIds[h.seg] || '',
              ter: mapaIds[h.ter] || '',
              qua: mapaIds[h.qua] || '',
              qui: mapaIds[h.qui] || '',
              sex: mapaIds[h.sex] || ''
            }));
          }

          salvarEstado();
          renderizarTudo();
          fecharModal('modal-dados');
          mostrarToast(`📥 Grade importada para o ${state.periodoAtivo}º Período!`);
        } else {
          mostrarToast('⚠️ Arquivo JSON não reconhecido.');
        }
      } catch {
        mostrarToast('⚠️ Erro ao ler o arquivo JSON.');
      }
    };
    reader.readAsText(file);
  }

  // NUVEM (FIREBASE OPCIONAL)
  function carregarScriptExterno(src) {
    return new Promise((resolve, reject) => {
      if (document.querySelector(`script[src="${src}"]`)) {
        resolve();
        return;
      }
      const s = document.createElement('script');
      s.src = src;
      s.onload = resolve;
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  async function inicializarFirebaseSeConfigurado() {
    const raw = localStorage.getItem(FIREBASE_CFG_KEY);
    const inputCfg = document.getElementById('input-firebase-config');
    if (raw && inputCfg) inputCfg.value = raw;
    if (!raw) {
      atualizarStatusNuvemUI(false, null);
      return;
    }

    try {
      const cfg = JSON.parse(raw);
      await carregarScriptExterno('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
      await carregarScriptExterno('https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js');
      await carregarScriptExterno('https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js');

      if (!window.firebase.apps.length) {
        firebaseApp = window.firebase.initializeApp(cfg);
      } else {
        firebaseApp = window.firebase.app();
      }
      firebaseAuth = window.firebase.auth();
      firebaseDb = window.firebase.firestore();

      document.getElementById('nuvem-auth-secao').hidden = false;

      firebaseAuth.onAuthStateChanged((user) => {
        usuarioNuvem = user;
        atualizarStatusNuvemUI(true, user);
        if (user) {
          firebaseDb.collection('painel_estudos').doc(user.uid).onSnapshot((doc) => {
            if (doc.exists && doc.data()?.payload) {
              ignorarSnapshotNuvem = true;
              state = { ...estadoPadrao(), ...doc.data().payload };
              salvarEstado(false);
              renderizarTudo();
              ignorarSnapshotNuvem = false;
            }
          });
        }
      });
    } catch {
      atualizarStatusNuvemUI(false, null);
      mostrarToast('⚠️ Configuração do Firebase inválida.');
    }
  }

  async function enviarEstadoParaNuvem() {
    if (!usuarioNuvem || !firebaseDb) return;
    await firebaseDb.collection('painel_estudos').doc(usuarioNuvem.uid).set({
      payload: state,
      atualizadoEm: new Date().toISOString()
    });
  }

  function atualizarStatusNuvemUI(configurado, user) {
    const dot = document.getElementById('nuvem-status-dot');
    const banner = document.getElementById('nuvem-status-banner');
    const resumoConta = document.getElementById('conta-nuvem-resumo');
    const deslogadoBox = document.getElementById('nuvem-deslogado-box');
    const logadoBox = document.getElementById('nuvem-logado-box');

    if (user) {
      dot.classList.add('online');
      banner.textContent = `🟢 Sincronizado na nuvem como ${user.email || 'Usuário conectado'}`;
      if (resumoConta) resumoConta.textContent = `Conectado na nuvem: ${user.email}`;
      deslogadoBox.hidden = true;
      logadoBox.hidden = false;
      document.getElementById('nuvem-usuario-email').textContent = user.email || 'Conectado';
    } else if (configurado) {
      dot.classList.remove('online');
      banner.textContent = '🟡 Firebase conectado. Faça login abaixo para sincronizar.';
      if (resumoConta) resumoConta.textContent = 'Firebase configurado (aguardando login).';
      deslogadoBox.hidden = false;
      logadoBox.hidden = true;
    } else {
      dot.classList.remove('online');
      banner.textContent = 'Modo Local: seus dados estão salvos apenas neste navegador.';
      if (resumoConta) resumoConta.textContent = 'Modo Local (sem conta conectada).';
      document.getElementById('nuvem-auth-secao').hidden = true;
    }
  }

  // BUSCA RÁPIDA (CTRL + K)
  let resultadosBuscaAtual = [];
  let indiceBuscaSelecionado = 0;

  function abrirBuscaRapida() {
    const inp = document.getElementById('input-busca-global');
    if (inp) inp.value = '';
    indiceBuscaSelecionado = 0;
    executarBuscaGlobal('');
    abrirModal('modal-busca');
    setTimeout(() => inp?.focus(), 30);
  }

  function executarBuscaGlobal(termoBruto) {
    const termo = String(termoBruto || '').trim().toLowerCase();
    const resultados = [];

    state.materias.forEach((m) => {
      const textoMat = `${m.nome} ${m.sala || ''} ${m.periodo}º período`.toLowerCase();
      if (!termo || textoMat.includes(termo)) {
        resultados.push({
          tipo: 'Matéria',
          titulo: m.nome,
          sub: `${m.periodo}º Período${m.sala ? ` • Sala ${m.sala}` : ''}`,
          acao: () => {
            state.periodoAtivo = Number(m.periodo) || 1;
            salvarEstado();
            renderizarTudo();
            navegarParaView('painel');
          }
        });
      }

      (m.links || []).forEach((lk) => {
        const textoLk = `${lk.titulo} ${lk.url} ${m.nome}`.toLowerCase();
        if (!termo || textoLk.includes(termo)) {
          resultados.push({
            tipo: 'Link',
            titulo: lk.titulo,
            sub: `${m.nome} • ${lk.url}`,
            acao: () => {
              window.open(sanitizarUrl(lk.url), '_blank', 'noopener,noreferrer');
            }
          });
        }
      });

      (m.provas || []).forEach((p) => {
        const textoPrv = `${p.nome} ${m.nome} ${formatarDataBR(p.data)}`.toLowerCase();
        if (!termo || textoPrv.includes(termo)) {
          resultados.push({
            tipo: 'Prova',
            titulo: `${p.nome} — ${m.nome}`,
            sub: `${m.periodo}º Período • Data: ${formatarDataBR(p.data)}`,
            acao: () => {
              irParaEstudoMateria(m.periodo, m.id);
            }
          });
        }

        (p.topicos || []).forEach((top) => {
          const textoTop = `${top.texto} ${top.obs || ''} ${p.nome} ${m.nome}`.toLowerCase();
          if (termo && textoTop.includes(termo)) {
            resultados.push({
              tipo: 'Tópico',
              titulo: top.texto,
              sub: `${m.nome} (${p.nome})${top.obs ? ` • ${top.obs}` : ''}`,
              acao: () => {
                irParaEstudoMateria(m.periodo, m.id);
              }
            });
          }
        });

        (p.flashcards || []).forEach((fc) => {
          const textoFc = `${fc.frente} ${fc.verso} ${p.nome} ${m.nome}`.toLowerCase();
          if (termo && textoFc.includes(termo)) {
            resultados.push({
              tipo: 'Flashcard',
              titulo: fc.frente,
              sub: `${m.nome} (${p.nome}) • Resp: ${fc.verso}`,
              acao: () => {
                irParaEstudoMateria(m.periodo, m.id);
              }
            });
          }
        });
      });
    });

    state.tarefas.forEach((t) => {
      const mat = state.materias.find((m) => m.id === t.materiaId);
      const subsTxt = (t.subtarefas || []).map((s) => s.texto).join(' ');
      const textoTar = `${t.titulo} ${mat?.nome || ''} ${subsTxt}`.toLowerCase();
      if (!termo || textoTar.includes(termo)) {
        resultados.push({
          tipo: 'Tarefa',
          titulo: t.titulo,
          sub: `${mat ? `${mat.nome} • ` : ''}${t.prazo ? `Prazo: ${formatarDataBR(t.prazo)}` : 'Sem prazo'}`,
          acao: () => {
            navegarParaView('painel');
            abrirModalEditarTarefa(t.id);
          }
        });
      }
    });

    if (termo && (state.blocoNotas || '').toLowerCase().includes(termo)) {
      resultados.push({
        tipo: 'Nota Rápida',
        titulo: 'Encontrado no Bloco de Notas Rápidas',
        sub: state.blocoNotas.slice(0, 90),
        acao: () => {
          navegarParaView('painel');
          setTimeout(() => document.getElementById('input-bloco-notas')?.focus(), 50);
        }
      });
    }

    resultadosBuscaAtual = resultados.slice(0, 25);
    indiceBuscaSelecionado = 0;
    renderizarResultadosBusca();
  }

  function renderizarResultadosBusca() {
    const lista = document.getElementById('lista-resultados-busca');
    const cont = document.getElementById('busca-contador-resultados');
    if (!lista) return;
    if (cont) cont.textContent = `${resultadosBuscaAtual.length} resultado(s)`;

    if (resultadosBuscaAtual.length === 0) {
      lista.innerHTML = '<p class="texto-vazio" style="padding:18px; text-align:center;">Nenhum resultado encontrado para esta busca.</p>';
      return;
    }

    lista.innerHTML = resultadosBuscaAtual.map((item, idx) => `
      <button type="button" class="busca-item ${idx === indiceBuscaSelecionado ? 'selecionado' : ''}" data-busca-idx="${idx}">
        <div class="busca-item-esq">
          <span class="busca-item-titulo">${escapeHtml(item.titulo)}</span>
          <span class="busca-item-sub">${escapeHtml(item.sub)}</span>
        </div>
        <span class="busca-item-tipo">${escapeHtml(item.tipo)}</span>
      </button>
    `).join('');
  }

  function navegarParaView(view) {
    document.body.dataset.desktopView = view;
    document.body.dataset.mobileTab = view;
    document.querySelectorAll('.topbar-view-btn').forEach((b) => b.classList.toggle('active', b.dataset.view === view));
    document.querySelectorAll('.mobile-tab-btn').forEach((b) => b.classList.toggle('active', b.dataset.tab === view));
    if (view === 'estudos') renderizarAbaEstudos();
    if (view === 'curso') renderizarAbaCurso();
    if (view === 'imprimiveis') renderizarPreviewImpressao();
  }

  function irParaEstudoMateria(periodo, matId) {
    document.getElementById('estudos-filtro-periodo').value = String(periodo);
    renderizarSelectsMaterias();
    document.getElementById('estudos-filtro-materia').value = matId;
    navegarParaView('estudos');
  }

  // MODAIS & EVENTOS
  function abrirModal(id) {
    const el = document.getElementById(id);
    if (el) el.hidden = false;
  }

  function fecharModal(id) {
    const el = document.getElementById(id);
    if (el) el.hidden = true;
  }

  function abrirModalEditarMateria(matId) {
    const mat = state.materias.find((m) => m.id === matId);
    if (!mat) return;

    document.getElementById('edit-materia-id').value = mat.id;
    document.getElementById('edit-materia-nome').value = mat.nome;
    document.getElementById('edit-materia-cor').value = mat.cor || '#3b5bfd';
    document.getElementById('edit-materia-sala').value = mat.sala || '';
    document.getElementById('edit-materia-ch').value = mat.cargaHoraria || 60;
    document.getElementById('edit-materia-horas-aula').value = mat.horasAula || 2;

    const selPer = document.getElementById('edit-materia-periodo');
    selPer.innerHTML = '';
    const qtd = Number(state.config.qtdPeriodos) || 10;
    for (let i = 1; i <= qtd; i++) {
      const opt = document.createElement('option');
      opt.value = String(i);
      opt.textContent = `${i}º Período`;
      selPer.appendChild(opt);
    }
    selPer.value = String(mat.periodo);
    abrirModal('modal-materia');
  }

  function abrirModalEditarTarefa(tarefaId) {
    const t = state.tarefas.find((item) => item.id === tarefaId);
    if (!t) return;

    document.getElementById('edit-tarefa-id').value = t.id;
    document.getElementById('edit-tarefa-titulo').value = t.titulo;
    document.getElementById('edit-tarefa-prazo').value = t.prazo || '';
    document.getElementById('edit-tarefa-status').value = t.status || 'fazer';
    const selPrioEdit = document.getElementById('edit-tarefa-prioridade');
    if (selPrioEdit) selPrioEdit.value = t.prioridade || 'media';

    const selMat = document.getElementById('edit-tarefa-materia');
    selMat.innerHTML = '<option value="">Sem matéria</option>';
    state.materias.forEach((m) => {
      const opt = document.createElement('option');
      opt.value = m.id;
      opt.textContent = `${m.nome} (${m.periodo}º Per.)`;
      selMat.appendChild(opt);
    });
    selMat.value = t.materiaId || '';

    subtarefasModalTemp = (t.subtarefas || []).map((s) => ({ ...s }));
    renderizarSubtarefasModal();
    abrirModal('modal-tarefa');
  }

  function renderizarSubtarefasModal() {
    const ul = document.getElementById('lista-subtarefas-modal');
    ul.innerHTML = subtarefasModalTemp.map((s, idx) => `
      <li style="display:flex; justify-content:space-between; align-items:center; padding:5px 8px; background:var(--bg-sub); border-radius:6px; font-size:0.8rem;">
        <label style="display:flex; align-items:center; gap:6px; cursor:pointer;">
          <input type="checkbox" ${s.feita ? 'checked' : ''} data-sub-idx="${idx}">
          <span style="${s.feita ? 'text-decoration:line-through; color:var(--text-muted);' : ''}">${escapeHtml(s.texto)}</span>
        </label>
        <button type="button" class="btn-del" data-del-sub-idx="${idx}">×</button>
      </li>
    `).join('');
  }

  function registrarEventos() {
    document.querySelectorAll('.topbar-view-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const view = btn.dataset.view;
        document.body.dataset.desktopView = view;
        document.querySelectorAll('.topbar-view-btn').forEach((b) => b.classList.toggle('active', b === btn));
        if (view === 'estudos') renderizarAbaEstudos();
        if (view === 'curso') renderizarAbaCurso();
        if (view === 'imprimiveis') renderizarPreviewImpressao();
      });
    });

    document.querySelectorAll('.mobile-tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tab = btn.dataset.tab;
        document.body.dataset.mobileTab = tab;
        document.querySelectorAll('.mobile-tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
        if (tab === 'estudos') renderizarAbaEstudos();
        if (tab === 'curso') renderizarAbaCurso();
        if (tab === 'imprimiveis') renderizarPreviewImpressao();
      });
    });

    document.getElementById('btn-tema').addEventListener('click', () => {
      const ordem = ['claro', 'escuro', 'oled'];
      const idx = ordem.indexOf(state.config.tema || 'claro');
      state.config.tema = ordem[(idx + 1) % ordem.length];
      salvarEstado();
      aplicarTema();
    });

    document.getElementById('select-periodo-ativo').addEventListener('change', (e) => {
      state.periodoAtivo = Number(e.target.value) || 1;
      document.getElementById('estudos-filtro-periodo').value = String(state.periodoAtivo);
      document.getElementById('print-periodo').value = String(state.periodoAtivo);
      salvarEstado();
      renderizarTudo();
    });

    document.getElementById('form-materia').addEventListener('submit', (e) => {
      e.preventDefault();
      const nome = document.getElementById('input-materia').value.trim();
      if (!nome) return;
      const cor = document.getElementById('input-cor-materia').value || PALETA_CORES[state.materias.length % PALETA_CORES.length];
      const sala = document.getElementById('input-sala').value.trim();
      const cargaHoraria = Math.max(10, Number(document.getElementById('input-carga-horaria').value) || 60);
      const horasAula = Math.max(1, Number(document.getElementById('input-horas-aula')?.value) || state.config.horasAulaPadrao || 2);

      state.materias.push({
        id: gerarId('mat'),
        periodo: state.periodoAtivo,
        nome,
        cor,
        sala,
        cargaHoraria,
        horasAula,
        modoFaltas: state.config.modoFaltasPadrao || 'dias',
        faltas: 0,
        faltasHoras: 0,
        fechada: false,
        tipoMedia: 'simples',
        grupos: [],
        notas: {},
        pesos: {},
        notaVR: '',
        vrMelhoraMenor: true,
        notaVS: '',
        dataVR: '',
        dataVS: '',
        links: [],
        provas: []
      });

      document.getElementById('input-materia').value = '';
      document.getElementById('input-sala').value = '';
      document.getElementById('input-cor-materia').value = PALETA_CORES[state.materias.length % PALETA_CORES.length];

      salvarEstado();
      renderizarTudo();
      mostrarToast(`📚 Matéria "${nome}" adicionada!`);
    });

    document.getElementById('lista-materias').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-acao]');
      if (!btn) return;
      const acao = btn.dataset.acao;
      const mat = state.materias.find((m) => m.id === btn.dataset.mat);
      if (!mat) return;

      if (acao === 'toggle-materia') {
        mat.fechada = !mat.fechada;
        salvarEstado();
        renderizarMaterias();
      } else if (acao === 'editar-materia') {
        e.stopPropagation();
        abrirModalEditarMateria(mat.id);
      } else if (acao === 'del-materia') {
        e.stopPropagation();
        if (confirm(`Excluir a matéria "${mat.nome}" e suas provas/notas?`)) {
          state.materias = state.materias.filter((m) => m.id !== mat.id);
          salvarEstado();
          renderizarTudo();
        }
      } else if (acao === 'modo-faltas') {
        mat.modoFaltas = btn.dataset.modo === 'horas' ? 'horas' : 'dias';
        salvarEstado();
        renderizarMaterias();
        renderizarAbaCurso();
        renderizarPreviewImpressao();
      } else if (acao === 'falta-mais') {
        mat.faltas = (Number(mat.faltas) || 0) + 1;
        salvarEstado();
        renderizarMaterias();
        renderizarAbaCurso();
        renderizarPreviewImpressao();
      } else if (acao === 'falta-menos') {
        mat.faltas = Math.max(0, (Number(mat.faltas) || 0) - 1);
        salvarEstado();
        renderizarMaterias();
        renderizarAbaCurso();
        renderizarPreviewImpressao();
      } else if (acao === 'falta-hora-delta') {
        const delta = Number(btn.dataset.delta) || 0;
        mat.faltasHoras = Math.max(0, (Number(mat.faltasHoras) || 0) + delta);
        salvarEstado();
        renderizarMaterias();
        renderizarAbaCurso();
        renderizarPreviewImpressao();
      } else if (acao === 'del-prova') {
        mat.provas = (mat.provas || []).filter((p) => p.id !== btn.dataset.prova);
        salvarEstado();
        renderizarTudo();
      } else if (acao === 'del-link') {
        mat.links = (mat.links || []).filter((l) => l.id !== btn.dataset.link);
        salvarEstado();
        renderizarMaterias();
        renderizarAbaEstudos();
      } else if (acao === 'ir-estudar') {
        document.getElementById('estudos-filtro-periodo').value = String(mat.periodo);
        renderizarSelectsMaterias();
        document.getElementById('estudos-filtro-materia').value = mat.id;
        document.body.dataset.desktopView = 'estudos';
        document.body.dataset.mobileTab = 'estudos';
        document.querySelectorAll('.topbar-view-btn').forEach((b) => b.classList.toggle('active', b.dataset.view === 'estudos'));
        document.querySelectorAll('.mobile-tab-btn').forEach((b) => b.classList.toggle('active', b.dataset.tab === 'estudos'));
        renderizarAbaEstudos();
      }
    });

    document.getElementById('lista-materias').addEventListener('change', (e) => {
      const el = e.target.closest('[data-acao]');
      if (!el) return;
      const mat = state.materias.find((m) => m.id === el.dataset.mat);
      if (!mat) return;

      if (el.dataset.acao === 'mudar-ch') {
        mat.cargaHoraria = Math.max(10, Number(el.value) || 60);
        salvarEstado();
        renderizarMaterias();
        renderizarAbaCurso();
      } else if (el.dataset.acao === 'mudar-horas-aula') {
        mat.horasAula = Math.max(1, Number(el.value) || 2);
        salvarEstado();
        renderizarMaterias();
        atualizarWidgetAulaAtual();
      } else if (el.dataset.acao === 'data-vr') {
        mat.dataVR = el.value;
        salvarEstado();
        renderizarCalendario();
        renderizarPreviewImpressao();
      } else if (el.dataset.acao === 'data-vs') {
        mat.dataVS = el.value;
        salvarEstado();
        renderizarCalendario();
        renderizarPreviewImpressao();
      }
    });

    document.getElementById('lista-materias').addEventListener('submit', (e) => {
      const form = e.target.closest('form[data-form]');
      if (!form) return;
      e.preventDefault();
      const mat = state.materias.find((m) => m.id === form.dataset.mat);
      if (!mat) return;

      if (form.dataset.form === 'add-prova') {
        const nome = form.nome.value.trim() || `P${(mat.provas || []).length + 1}`;
        const data = form.data.value;
        mat.provas.push({ id: gerarId('prv'), nome, data, topicos: [], flashcards: [] });
        salvarEstado();
        renderizarTudo();
      } else if (form.dataset.form === 'add-link') {
        const titulo = form.titulo.value.trim();
        const url = form.url.value.trim();
        if (!titulo || !url) return;
        mat.links.push({ id: gerarId('lnk'), titulo, url });
        salvarEstado();
        renderizarMaterias();
        renderizarAbaEstudos();
        mostrarToast('🔗 Link salvo na matéria!');
      }
    });

    document.getElementById('lista-notas').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-acao]');
      if (!btn) return;
      const mat = state.materias.find((m) => m.id === btn.dataset.mat);
      if (!mat) return;

      if (btn.dataset.acao === 'toggle-simular') {
        if (simulacoesNotas[mat.id]) {
          delete simulacoesNotas[mat.id];
        } else {
          simulacoesNotas[mat.id] = {
            notas: { ...(mat.notas || {}) },
            notaVR: mat.notaVR ?? '',
            notaVS: mat.notaVS ?? ''
          };
        }
        renderizarNotas();
      } else if (btn.dataset.acao === 'sair-simular') {
        delete simulacoesNotas[mat.id];
        renderizarNotas();
      } else if (btn.dataset.acao === 'aplicar-simular') {
        const sim = simulacoesNotas[mat.id];
        if (sim) {
          mat.notas = { ...sim.notas };
          mat.notaVR = sim.notaVR;
          mat.notaVS = sim.notaVS;
          delete simulacoesNotas[mat.id];
          salvarEstado();
          renderizarTudo();
          mostrarToast('✅ Notas simuladas aplicadas oficialmente!');
        }
      } else if (btn.dataset.acao === 'add-grupo') {
        if (!Array.isArray(mat.grupos)) mat.grupos = [];
        mat.grupos.push({ id: gerarId('grp'), nome: `Grupo ${mat.grupos.length + 1}`, peso: 50 });
        salvarEstado();
        renderizarNotas();
      } else if (btn.dataset.acao === 'del-grupo') {
        if (Array.isArray(mat.grupos) && mat.grupos.length > 1) {
          const gid = btn.dataset.grupo;
          mat.grupos = mat.grupos.filter((g) => g.id !== gid);
          const fallbackId = mat.grupos[0].id;
          (mat.provas || []).forEach((p) => {
            if (p.grupoId === gid) p.grupoId = fallbackId;
          });
          salvarEstado();
          renderizarNotas();
        }
      }
    });

    document.getElementById('lista-notas').addEventListener('input', (e) => {
      const el = e.target.closest('[data-acao]');
      if (!el) return;
      const mat = state.materias.find((m) => m.id === el.dataset.mat);
      if (!mat) return;

      const sim = simulacoesNotas[mat.id] || null;

      if (el.dataset.acao === 'editar-nota') {
        if (sim) sim.notas[el.dataset.prova] = el.value;
        else {
          if (!mat.notas) mat.notas = {};
          mat.notas[el.dataset.prova] = el.value;
          salvarEstado();
        }
        renderizarNotas();
        if (!sim) { renderizarAbaCurso(); renderizarPreviewImpressao(); }
      } else if (el.dataset.acao === 'editar-peso') {
        if (!mat.pesos) mat.pesos = {};
        mat.pesos[el.dataset.prova] = el.value;
        salvarEstado();
        renderizarNotas();
      } else if (el.dataset.acao === 'editar-vr') {
        if (sim) sim.notaVR = el.value;
        else {
          mat.notaVR = el.value;
          salvarEstado();
        }
        renderizarNotas();
      } else if (el.dataset.acao === 'editar-vs') {
        if (sim) sim.notaVS = el.value;
        else {
          mat.notaVS = el.value;
          salvarEstado();
        }
        renderizarNotas();
      } else if (el.dataset.acao === 'editar-nome-grupo') {
        const grp = (mat.grupos || []).find((g) => g.id === el.dataset.grupo);
        if (grp) {
          grp.nome = el.value;
          salvarEstado();
          renderizarNotas();
        }
      } else if (el.dataset.acao === 'editar-peso-grupo') {
        const grp = (mat.grupos || []).find((g) => g.id === el.dataset.grupo);
        if (grp) {
          grp.peso = Math.max(1, parseFloat(el.value) || 1);
          salvarEstado();
          renderizarNotas();
        }
      }
    });

    document.getElementById('lista-notas').addEventListener('change', (e) => {
      const el = e.target.closest('[data-acao]');
      if (!el) return;
      const mat = state.materias.find((m) => m.id === el.dataset.mat);
      if (!mat) return;

      if (el.dataset.acao === 'tipo-media') {
        mat.tipoMedia = el.value;
        if (mat.tipoMedia === 'grupos' && (!Array.isArray(mat.grupos) || mat.grupos.length === 0)) {
          mat.grupos = [
            { id: gerarId('grp'), nome: 'Teoria / Provas', peso: 70 },
            { id: gerarId('grp'), nome: 'Prática / Lab', peso: 30 }
          ];
          (mat.provas || []).forEach((p) => {
            if (!p.grupoId) p.grupoId = mat.grupos[0].id;
          });
        }
        salvarEstado();
        renderizarNotas();
      } else if (el.dataset.acao === 'editar-grupo-prova') {
        const prv = (mat.provas || []).find((p) => p.id === el.dataset.prova);
        if (prv) {
          prv.grupoId = el.value;
          salvarEstado();
          renderizarNotas();
        }
      } else if (el.dataset.acao === 'vr-melhora') {
        mat.vrMelhoraMenor = el.checked;
        salvarEstado();
        renderizarNotas();
      }
    });

    document.getElementById('form-tarefa').addEventListener('submit', (e) => {
      e.preventDefault();
      const titulo = document.getElementById('input-tarefa').value.trim();
      if (!titulo) return;
      state.tarefas.push({
        id: gerarId('tar'),
        titulo,
        materiaId: document.getElementById('select-materia-tarefa').value,
        prioridade: document.getElementById('select-prioridade-tarefa')?.value || 'media',
        prazo: document.getElementById('input-prazo-tarefa').value,
        status: 'fazer',
        subtarefas: []
      });
      document.getElementById('input-tarefa').value = '';
      document.getElementById('input-prazo-tarefa').value = '';
      salvarEstado();
      renderizarKanban();
      renderizarCalendario();
      renderizarPreviewImpressao();
    });

    document.getElementById('filtro-materia-kanban').addEventListener('change', renderizarKanban);
    document.getElementById('ordenar-kanban')?.addEventListener('change', renderizarKanban);

    document.querySelectorAll('.kanban-coluna').forEach((col) => {
      col.addEventListener('dragover', (e) => e.preventDefault());
      col.addEventListener('drop', (e) => {
        e.preventDefault();
        const tarefaId = e.dataTransfer.getData('text/plain');
        const t = state.tarefas.find((item) => item.id === tarefaId);
        if (t && col.dataset.status) {
          t.status = col.dataset.status;
          salvarEstado();
          renderizarKanban();
          renderizarCalendario();
          renderizarPreviewImpressao();
        }
      });
    });

    document.querySelector('.kanban-board').addEventListener('click', (e) => {
      const el = e.target.closest('[data-acao]');
      if (!el) return;
      const t = state.tarefas.find((item) => item.id === el.dataset.tarefa);
      if (!t) return;

      if (el.dataset.acao === 'mover-tarefa') {
        t.status = el.dataset.destino;
        salvarEstado();
        renderizarKanban();
        renderizarCalendario();
      } else if (el.dataset.acao === 'del-tarefa') {
        state.tarefas = state.tarefas.filter((item) => item.id !== t.id);
        salvarEstado();
        renderizarKanban();
        renderizarCalendario();
      } else if (el.dataset.acao === 'editar-tarefa') {
        abrirModalEditarTarefa(t.id);
      } else if (el.dataset.acao === 'toggle-subtarefa') {
        const sub = (t.subtarefas || []).find((s) => s.id === el.dataset.sub);
        if (sub) {
          sub.feita = el.checked;
          salvarEstado();
          renderizarKanban();
        }
      }
    });

    document.getElementById('btn-add-linha').addEventListener('click', () => {
      if (!state.horariosPorPeriodo[state.periodoAtivo]) state.horariosPorPeriodo[state.periodoAtivo] = [];
      const linhas = state.horariosPorPeriodo[state.periodoAtivo];
      const proximaFaixa = calcularProximaFaixaHorario(linhas);
      linhas.push({
        id: gerarId('hor'),
        hora: proximaFaixa,
        seg: '', ter: '', qua: '', qui: '', sex: ''
      });
      salvarEstado();
      renderizarHorarios();
      renderizarPreviewImpressao();
    });

    document.getElementById('select-preset-horarios').addEventListener('change', (e) => {
      const chave = e.target.value;
      e.target.value = '';
      if (!chave || !PRESETS_GRADE_HORARIOS[chave]) return;

      const atuais = state.horariosPorPeriodo[state.periodoAtivo] || [];
      const temMateriasPreenchidas = atuais.some((l) => getDiasSemanaAtivos().some((d) => Boolean(l[d])));
      if (temMateriasPreenchidas && !confirm('Substituir as linhas atuais do quadro de horários por este modelo?')) {
        return;
      }

      state.horariosPorPeriodo[state.periodoAtivo] = PRESETS_GRADE_HORARIOS[chave].map((faixa) => ({
        id: gerarId('hor'),
        hora: faixa,
        seg: '', ter: '', qua: '', qui: '', sex: ''
      }));
      salvarEstado();
      renderizarHorarios();
      atualizarWidgetAulaAtual();
      renderizarPreviewImpressao();
      mostrarToast('⏰ Faixas de horário preenchidas!');
    });

    document.getElementById('corpo-horarios').addEventListener('change', (e) => {
      const selHora = e.target.closest('[data-acao="horario-hora-select"]');
      if (selHora) {
        const linhas = state.horariosPorPeriodo[state.periodoAtivo] || [];
        const linha = linhas.find((l) => l.id === selHora.dataset.linha);
        if (linha) {
          if (selHora.value === '__custom__') {
            linha._editandoCustom = true;
            renderizarHorarios();
          } else {
            linha.hora = selHora.value;
            delete linha._editandoCustom;
            salvarEstado();
            renderizarHorarios();
            atualizarWidgetAulaAtual();
            renderizarPreviewImpressao();
          }
        }
        return;
      }

      const sel = e.target.closest('[data-acao="horario-celula"]');
      if (!sel) return;
      const linhas = state.horariosPorPeriodo[state.periodoAtivo] || [];
      const linha = linhas.find((l) => l.id === sel.dataset.linha);
      if (linha) {
        linha[sel.dataset.dia] = sel.value;
        salvarEstado();
        renderizarHorarios();
        atualizarWidgetAulaAtual();
        renderizarPreviewImpressao();
      }
    });

    const confirmarHoraCustom = (inp) => {
      if (!inp || inp.dataset.salvo) return;
      inp.dataset.salvo = '1';
      const linhas = state.horariosPorPeriodo[state.periodoAtivo] || [];
      const linha = linhas.find((l) => l.id === inp.dataset.linha);
      if (linha) {
        const novoVal = inp.value.trim();
        if (novoVal) linha.hora = novoVal;
        delete linha._editandoCustom;
        salvarEstado();
        renderizarHorarios();
        atualizarWidgetAulaAtual();
        renderizarPreviewImpressao();
      }
    };

    document.getElementById('corpo-horarios').addEventListener('keydown', (e) => {
      const inp = e.target.closest('[data-acao="horario-hora-custom"]');
      if (!inp) return;
      if (e.key === 'Enter') {
        e.preventDefault();
        confirmarHoraCustom(inp);
      } else if (e.key === 'Escape') {
        const linhas = state.horariosPorPeriodo[state.periodoAtivo] || [];
        const linha = linhas.find((l) => l.id === inp.dataset.linha);
        if (linha) delete linha._editandoCustom;
        renderizarHorarios();
      }
    });

    document.getElementById('corpo-horarios').addEventListener('blur', (e) => {
      const inp = e.target.closest('[data-acao="horario-hora-custom"]');
      if (inp) confirmarHoraCustom(inp);
    }, true);

    document.getElementById('corpo-horarios').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-acao="del-linha-horario"]');
      if (!btn) return;
      state.horariosPorPeriodo[state.periodoAtivo] =
        (state.horariosPorPeriodo[state.periodoAtivo] || []).filter((l) => l.id !== btn.dataset.linha);
      salvarEstado();
      renderizarHorarios();
      atualizarWidgetAulaAtual();
      renderizarPreviewImpressao();
    });

    document.getElementById('cal-prev').addEventListener('click', () => {
      calMes--;
      if (calMes < 0) { calMes = 11; calAno--; }
      renderizarCalendario();
    });

    document.getElementById('cal-next').addEventListener('click', () => {
      calMes++;
      if (calMes > 11) { calMes = 0; calAno++; }
      renderizarCalendario();
    });

    document.getElementById('btn-ver-proximos').addEventListener('click', () => {
      calDiaSelecionado = null;
      renderizarCalendario();
    });

    document.getElementById('btn-exportar-ics').addEventListener('click', exportarCalendarioICS);

    document.getElementById('pomo-toggle-btn').addEventListener('click', alternarTimerPomodoro);
    document.getElementById('pomo-reset-btn').addEventListener('click', () => {
      clearInterval(pomoIntervalo);
      pomoIntervalo = null;
      if (pomoModo === 'cronometro') pomoSegundos = 0;
      else pomoSegundos = (pomoModo === 'foco' ? state.config.focoMin : state.config.pausaMin) * 60;
      atualizarPomodoroDisplay();
    });
    document.getElementById('pomo-modo-select').addEventListener('change', (e) => {
      clearInterval(pomoIntervalo);
      pomoIntervalo = null;
      pomoModo = e.target.value;
      if (pomoModo === 'cronometro') pomoSegundos = 0;
      else pomoSegundos = (pomoModo === 'foco' ? state.config.focoMin : state.config.pausaMin) * 60;
      atualizarPomodoroDisplay();
    });
    document.getElementById('pomo-materia-select').addEventListener('change', atualizarPomodoroMetaUI);
    document.getElementById('pomo-salvar-crono-btn').addEventListener('click', () => {
      if (pomoSegundos < 60) return;
      clearInterval(pomoIntervalo);
      pomoIntervalo = null;
      const mins = Math.round(pomoSegundos / 60);
      const reg = registrarMinutosEstudo(mins);
      pomoSegundos = 0;
      atualizarPomodoroDisplay();
      mostrarToast(`⏱️ ${reg.mins} min salvos em ${reg.nomeDestino}!`);
    });

    document.getElementById('estudos-filtro-periodo').addEventListener('change', () => {
      renderizarSelectsMaterias();
      renderizarAbaEstudos();
    });
    document.getElementById('estudos-filtro-materia').addEventListener('change', renderizarAbaEstudos);
    document.getElementById('estudos-filtro-status').addEventListener('change', renderizarAbaEstudos);

    document.getElementById('view-estudos').addEventListener('submit', (e) => {
      const form = e.target.closest('form[data-form]');
      if (!form) return;
      e.preventDefault();
      const mat = state.materias.find((m) => m.id === form.dataset.mat);
      if (!mat) return;

      if (form.dataset.form === 'add-link') {
        mat.links.push({ id: gerarId('lnk'), titulo: form.titulo.value.trim(), url: form.url.value.trim() });
        salvarEstado();
        renderizarMaterias();
        renderizarAbaEstudos();
        mostrarToast('🔗 Link adicionado!');
      } else if (form.dataset.form === 'add-topico') {
        const prova = (mat.provas || []).find((p) => p.id === form.dataset.prova);
        if (!prova) return;
        prova.topicos.push({
          id: gerarId('top'),
          texto: form.texto.value.trim(),
          obs: form.obs.value.trim(),
          estudado: false,
          dataEstudado: null,
          nivelRevisao: 0
        });
        salvarEstado();
        renderizarTopbar();
        renderizarAbaEstudos();
        renderizarPreviewImpressao();
      } else if (form.dataset.form === 'add-flashcard') {
        const prova = (mat.provas || []).find((p) => p.id === form.dataset.prova);
        if (!prova) return;
        prova.flashcards.push({
          id: gerarId('fc'),
          frente: form.frente.value.trim(),
          verso: form.verso.value.trim()
        });
        flashcardIndicePorProva[prova.id] = prova.flashcards.length - 1;
        flashcardVersoPorProva[prova.id] = false;
        salvarEstado();
        renderizarAbaEstudos();
        mostrarToast('🃏 Flashcard criado!');
      }
    });

    document.getElementById('view-estudos').addEventListener('click', (e) => {
      const el = e.target.closest('[data-acao]');
      if (!el) return;
      const acao = el.dataset.acao;

      if (acao === 'virar-flashcard') {
        const pid = el.dataset.prova;
        flashcardVersoPorProva[pid] = !flashcardVersoPorProva[pid];
        renderizarAbaEstudos();
        return;
      }
      if (acao === 'fc-prev' || acao === 'fc-next') {
        const pid = el.dataset.prova;
        let total = 0;
        state.materias.forEach((m) => (m.provas || []).forEach((p) => { if (p.id === pid) total = (p.flashcards || []).length; }));
        if (total > 0) {
          const cur = flashcardIndicePorProva[pid] || 0;
          flashcardIndicePorProva[pid] = acao === 'fc-next' ? (cur + 1) % total : (cur - 1 + total) % total;
          flashcardVersoPorProva[pid] = false;
          renderizarAbaEstudos();
        }
        return;
      }

      const mat = state.materias.find((m) => m.id === el.dataset.mat);
      if (!mat) return;

      if (acao === 'del-link') {
        mat.links = (mat.links || []).filter((l) => l.id !== el.dataset.link);
        salvarEstado();
        renderizarMaterias();
        renderizarAbaEstudos();
        return;
      }

      const prova = (mat.provas || []).find((p) => p.id === el.dataset.prova);
      if (!prova) return;

      if (acao === 'toggle-topico') {
        const top = (prova.topicos || []).find((t) => t.id === el.dataset.topico);
        if (top) {
          top.estudado = el.checked;
          top.dataEstudado = top.estudado ? hojeISO() : null;
          top.nivelRevisao = 0;
          salvarEstado();
          renderizarTopbar();
          renderizarAbaEstudos();
          renderizarPreviewImpressao();
        }
      } else if (acao === 'marcar-revisado') {
        e.preventDefault();
        const top = (prova.topicos || []).find((t) => t.id === el.dataset.topico);
        if (top && top.dataEstudado) {
          const diff = diferencaDiasHoje(top.dataEstudado);
          const dias = diff !== null ? -diff : 0;
          top.nivelRevisao = dias >= 7 ? 7 : 3;
          salvarEstado();
          renderizarTopbar();
          renderizarAbaEstudos();
          mostrarToast('✅ Revisão espaçada registrada!');
        }
      } else if (acao === 'del-topico') {
        prova.topicos = (prova.topicos || []).filter((t) => t.id !== el.dataset.topico);
        salvarEstado();
        renderizarTopbar();
        renderizarAbaEstudos();
        renderizarPreviewImpressao();
      } else if (acao === 'del-flashcard') {
        prova.flashcards = (prova.flashcards || []).filter((f) => f.id !== el.dataset.fc);
        salvarEstado();
        renderizarAbaEstudos();
      }
    });

    document.getElementById('input-curso-ch-total').addEventListener('change', (e) => {
      state.config.cursoCH = Math.max(200, Number(e.target.value) || 3600);
      salvarEstado();
      renderizarAbaCurso();
    });

    ['print-modelo', 'print-periodo', 'print-orientacao', 'print-opt-cabecalho', 'print-opt-salas-faltas', 'print-opt-obs', 'print-opt-anotacoes'].forEach((id) => {
      document.getElementById(id)?.addEventListener('change', renderizarPreviewImpressao);
    });
    document.getElementById('btn-executar-impressao').addEventListener('click', () => {
      window.print();
    });

    document.getElementById('btn-editar-qtd-periodos').addEventListener('click', () => {
      document.getElementById('input-qtd-periodos').value = state.config.qtdPeriodos;
      abrirModal('modal-periodos');
    });
    document.getElementById('btn-fechar-modal-periodos').addEventListener('click', () => fecharModal('modal-periodos'));
    document.getElementById('btn-cancelar-periodos').addEventListener('click', () => fecharModal('modal-periodos'));
    document.getElementById('form-periodos').addEventListener('submit', (e) => {
      e.preventDefault();
      state.config.qtdPeriodos = Math.max(1, Math.min(20, Number(document.getElementById('input-qtd-periodos').value) || 10));
      salvarEstado();
      renderizarTudo();
      fecharModal('modal-periodos');
    });

    document.getElementById('btn-fechar-modal-materia').addEventListener('click', () => fecharModal('modal-materia'));
    document.getElementById('btn-cancelar-materia').addEventListener('click', () => fecharModal('modal-materia'));
    document.getElementById('form-editar-materia').addEventListener('submit', (e) => {
      e.preventDefault();
      const id = document.getElementById('edit-materia-id').value;
      const mat = state.materias.find((m) => m.id === id);
      if (mat) {
        mat.nome = document.getElementById('edit-materia-nome').value.trim();
        mat.cor = document.getElementById('edit-materia-cor').value;
        mat.periodo = Number(document.getElementById('edit-materia-periodo').value) || 1;
        mat.sala = document.getElementById('edit-materia-sala').value.trim();
        mat.cargaHoraria = Math.max(10, Number(document.getElementById('edit-materia-ch').value) || 60);
        mat.horasAula = Math.max(1, Number(document.getElementById('edit-materia-horas-aula').value) || 2);
        salvarEstado();
        renderizarTudo();
      }
      fecharModal('modal-materia');
    });

    document.getElementById('btn-fechar-modal-tarefa').addEventListener('click', () => fecharModal('modal-tarefa'));
    document.getElementById('btn-cancelar-tarefa').addEventListener('click', () => fecharModal('modal-tarefa'));
    document.getElementById('btn-add-subtarefa').addEventListener('click', () => {
      const inp = document.getElementById('input-nova-subtarefa');
      const txt = inp.value.trim();
      if (!txt) return;
      subtarefasModalTemp.push({ id: gerarId('sub'), texto: txt, feita: false });
      inp.value = '';
      renderizarSubtarefasModal();
    });
    document.getElementById('lista-subtarefas-modal').addEventListener('click', (e) => {
      const del = e.target.closest('[data-del-sub-idx]');
      if (del) {
        subtarefasModalTemp.splice(Number(del.dataset.delSubIdx), 1);
        renderizarSubtarefasModal();
        return;
      }
      const chk = e.target.closest('[data-sub-idx]');
      if (chk) {
        subtarefasModalTemp[Number(chk.dataset.subIdx)].feita = chk.checked;
        renderizarSubtarefasModal();
      }
    });
    document.getElementById('form-editar-tarefa').addEventListener('submit', (e) => {
      e.preventDefault();
      const id = document.getElementById('edit-tarefa-id').value;
      const t = state.tarefas.find((item) => item.id === id);
      if (t) {
        t.titulo = document.getElementById('edit-tarefa-titulo').value.trim();
        t.materiaId = document.getElementById('edit-tarefa-materia').value;
        t.prioridade = document.getElementById('edit-tarefa-prioridade')?.value || 'media';
        t.prazo = document.getElementById('edit-tarefa-prazo').value;
        t.status = document.getElementById('edit-tarefa-status').value;
        t.subtarefas = subtarefasModalTemp;
        salvarEstado();
        renderizarKanban();
        renderizarCalendario();
        renderizarPreviewImpressao();
      }
      fecharModal('modal-tarefa');
    });

    const abrirConta = () => {
      document.getElementById('input-conta-nome').value = state.perfil.nome || '';
      document.getElementById('input-conta-sobrenome').value = state.perfil.sobrenome || '';
      document.getElementById('input-conta-curso').value = state.perfil.curso || '';
      const img = document.getElementById('conta-avatar-preview-img');
      const ini = document.getElementById('conta-avatar-preview-iniciais');
      if (state.perfil.foto) {
        img.src = state.perfil.foto;
        img.hidden = false;
        ini.hidden = true;
      } else {
        img.hidden = true;
        ini.textContent = `${(state.perfil.nome || 'S')[0]}${(state.perfil.sobrenome || 'N')[0]}`.toUpperCase();
        ini.hidden = false;
      }
      abrirModal('modal-conta');
    };
    document.getElementById('topbar-perfil-texto-btn').addEventListener('click', abrirConta);
    document.getElementById('btn-topbar-perfil').addEventListener('click', abrirConta);
    document.getElementById('btn-fechar-modal-conta').addEventListener('click', () => fecharModal('modal-conta'));
    document.getElementById('btn-cancelar-conta').addEventListener('click', () => fecharModal('modal-conta'));
    document.getElementById('btn-conta-abrir-nuvem').addEventListener('click', () => {
      fecharModal('modal-conta');
      abrirModal('modal-nuvem');
    });

    document.getElementById('input-conta-foto').addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        state.perfil.foto = ev.target.result;
        document.getElementById('conta-avatar-preview-img').src = state.perfil.foto;
        document.getElementById('conta-avatar-preview-img').hidden = false;
        document.getElementById('conta-avatar-preview-iniciais').hidden = true;
      };
      reader.readAsDataURL(file);
    });

    document.getElementById('btn-remover-foto').addEventListener('click', () => {
      state.perfil.foto = '';
      document.getElementById('conta-avatar-preview-img').hidden = true;
      document.getElementById('conta-avatar-preview-iniciais').hidden = false;
    });

    document.getElementById('form-conta').addEventListener('submit', (e) => {
      e.preventDefault();
      state.perfil.nome = document.getElementById('input-conta-nome').value.trim() || 'Seu';
      state.perfil.sobrenome = document.getElementById('input-conta-sobrenome').value.trim() || 'Nome';
      state.perfil.curso = document.getElementById('input-conta-curso').value.trim();
      salvarEstado();
      renderizarTopbar();
      renderizarSaudacaoEData();
      renderizarPreviewImpressao();
      fecharModal('modal-conta');
      mostrarToast('👤 Perfil atualizado!');
    });

    document.getElementById('btn-topbar-config').addEventListener('click', () => {
      document.getElementById('select-config-tema').value = state.config.tema || 'claro';
      document.getElementById('select-config-cor-destaque').value = state.config.corDestaque || 'azul';
      document.getElementById('input-config-qtd-periodos').value = state.config.qtdPeriodos;
      document.getElementById('input-config-curso-ch').value = state.config.cursoCH;
      document.getElementById('input-config-foco').value = state.config.focoMin;
      document.getElementById('input-config-pausa').value = state.config.pausaMin;
      document.getElementById('input-config-meta-semanal').value = state.config.metaSemanalHoras;
      document.getElementById('input-config-media-aprov').value = state.config.mediaAprov;
      document.getElementById('input-config-media-vs').value = state.config.mediaVS;
      document.getElementById('input-config-media-final-vs').value = state.config.mediaFinalVS ?? 5.0;
      document.getElementById('input-config-horas-aula').value = state.config.horasAulaPadrao;
      document.getElementById('select-config-modo-faltas').value = state.config.modoFaltasPadrao || 'dias';
      document.getElementById('input-config-mostrar-sabado').checked = Boolean(state.config.mostrarSabado);
      abrirModal('modal-config');
    });
    document.getElementById('btn-fechar-modal-config').addEventListener('click', () => fecharModal('modal-config'));
    document.getElementById('btn-cancelar-config').addEventListener('click', () => fecharModal('modal-config'));
    document.getElementById('btn-config-abrir-dados').addEventListener('click', () => {
      fecharModal('modal-config');
      abrirModal('modal-dados');
    });
    document.getElementById('btn-config-abrir-nuvem').addEventListener('click', () => {
      fecharModal('modal-config');
      abrirModal('modal-nuvem');
    });
    document.getElementById('btn-resetar-tudo').addEventListener('click', () => {
      if (confirm('Tem certeza que deseja apagar TODOS os dados salvos? Esta ação não pode ser desfeita.')) {
        state = estadoPadrao();
        salvarEstado();
        renderizarTudo();
        fecharModal('modal-config');
        mostrarToast('🗑️ Todos os dados foram resetados.');
      }
    });
    document.getElementById('form-config').addEventListener('submit', (e) => {
      e.preventDefault();
      state.config.tema = document.getElementById('select-config-tema').value || 'claro';
      state.config.corDestaque = document.getElementById('select-config-cor-destaque').value || 'azul';
      state.config.qtdPeriodos = Math.max(1, Math.min(20, Number(document.getElementById('input-config-qtd-periodos').value) || 10));
      state.config.cursoCH = Math.max(200, Number(document.getElementById('input-config-curso-ch').value) || 3600);
      state.config.focoMin = Math.max(1, Number(document.getElementById('input-config-foco').value) || 25);
      state.config.pausaMin = Math.max(1, Number(document.getElementById('input-config-pausa').value) || 5);
      state.config.metaSemanalHoras = Math.max(0.5, Number(document.getElementById('input-config-meta-semanal').value) || 10);
      state.config.mediaAprov = Number(document.getElementById('input-config-media-aprov').value) || 6.0;
      state.config.mediaVS = Number(document.getElementById('input-config-media-vs').value) || 4.0;
      state.config.mediaFinalVS = Number(document.getElementById('input-config-media-final-vs').value) || 5.0;
      state.config.horasAulaPadrao = Math.max(1, Number(document.getElementById('input-config-horas-aula').value) || 2);
      state.config.modoFaltasPadrao = document.getElementById('select-config-modo-faltas').value || 'dias';
      state.config.mostrarSabado = document.getElementById('input-config-mostrar-sabado').checked;

      if (!pomoIntervalo && pomoModo !== 'cronometro') {
        pomoSegundos = (pomoModo === 'foco' ? state.config.focoMin : state.config.pausaMin) * 60;
        atualizarPomodoroDisplay();
      }
      salvarEstado();
      renderizarTudo();
      fecharModal('modal-config');
      mostrarToast('⚙️ Configurações salvas!');
    });

    // Bloco de Notas Rápidas
    let timerBlocoNotas = null;
    document.getElementById('input-bloco-notas')?.addEventListener('input', (e) => {
      state.blocoNotas = e.target.value;
      const charsEl = document.getElementById('bloco-notas-chars');
      const statusEl = document.getElementById('bloco-notas-status');
      if (charsEl) {
        const len = state.blocoNotas.length;
        charsEl.textContent = `${len} caractere${len === 1 ? '' : 's'}`;
      }
      if (statusEl) statusEl.textContent = 'Salvando...';
      clearTimeout(timerBlocoNotas);
      timerBlocoNotas = setTimeout(() => {
        salvarEstado();
        if (statusEl) statusEl.textContent = 'Salvo automaticamente';
      }, 250);
    });
    document.getElementById('btn-limpar-bloco-notas')?.addEventListener('click', () => {
      if (!state.blocoNotas) return;
      if (confirm('Limpar todo o conteúdo do Bloco de Notas Rápidas?')) {
        state.blocoNotas = '';
        salvarEstado();
        renderizarBlocoNotas();
      }
    });

    // Busca Rápida (Ctrl + K)
    document.getElementById('btn-topbar-busca')?.addEventListener('click', abrirBuscaRapida);
    document.getElementById('btn-fechar-modal-busca')?.addEventListener('click', () => fecharModal('modal-busca'));
    document.getElementById('input-busca-global')?.addEventListener('input', (e) => {
      executarBuscaGlobal(e.target.value);
    });
    document.getElementById('input-busca-global')?.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (resultadosBuscaAtual.length > 0) {
          indiceBuscaSelecionado = (indiceBuscaSelecionado + 1) % resultadosBuscaAtual.length;
          renderizarResultadosBusca();
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (resultadosBuscaAtual.length > 0) {
          indiceBuscaSelecionado = (indiceBuscaSelecionado - 1 + resultadosBuscaAtual.length) % resultadosBuscaAtual.length;
          renderizarResultadosBusca();
        }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const item = resultadosBuscaAtual[indiceBuscaSelecionado];
        if (item) {
          fecharModal('modal-busca');
          item.acao();
        }
      }
    });
    document.getElementById('lista-resultados-busca')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-busca-idx]');
      if (!btn) return;
      const item = resultadosBuscaAtual[Number(btn.dataset.buscaIdx)];
      if (item) {
        fecharModal('modal-busca');
        item.acao();
      }
    });
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        const modalBusca = document.getElementById('modal-busca');
        if (modalBusca && !modalBusca.hidden) fecharModal('modal-busca');
        else abrirBuscaRapida();
      } else if (e.key === 'Escape') {
        document.querySelectorAll('.modal-overlay:not([hidden])').forEach((m) => {
          m.hidden = true;
        });
      }
    });

    document.getElementById('btn-topbar-ajuda').addEventListener('click', () => abrirModal('modal-ajuda'));
    document.getElementById('btn-fechar-modal-ajuda').addEventListener('click', () => fecharModal('modal-ajuda'));
    document.getElementById('input-busca-ajuda').addEventListener('input', (e) => {
      const termo = e.target.value.toLowerCase().trim();
      document.querySelectorAll('#lista-tutoriais .tutorial-item').forEach((det) => {
        det.style.display = det.textContent.toLowerCase().includes(termo) ? 'block' : 'none';
        if (termo) det.open = true;
      });
    });

    document.getElementById('btn-abrir-modal-dados').addEventListener('click', () => abrirModal('modal-dados'));
    document.getElementById('btn-fechar-modal-dados').addEventListener('click', () => fecharModal('modal-dados'));
    document.getElementById('btn-exportar-turma').addEventListener('click', exportarGradeTurma);
    document.getElementById('btn-exportar-backup').addEventListener('click', exportarBackupCompleto);
    document.getElementById('input-importar-arquivo').addEventListener('change', (e) => {
      importarArquivoJSON(e.target.files?.[0]);
      e.target.value = '';
    });

    document.getElementById('btn-abrir-modal-nuvem').addEventListener('click', () => abrirModal('modal-nuvem'));
    document.getElementById('btn-fechar-modal-nuvem').addEventListener('click', () => fecharModal('modal-nuvem'));
    document.getElementById('btn-salvar-firebase-config').addEventListener('click', () => {
      const txt = document.getElementById('input-firebase-config').value.trim();
      try {
        JSON.parse(txt);
        localStorage.setItem(FIREBASE_CFG_KEY, txt);
        inicializarFirebaseSeConfigurado();
        mostrarToast('☁️ Configuração do Firebase salva!');
      } catch {
        mostrarToast('⚠️ Cole um JSON válido do Firebase.');
      }
    });
    document.getElementById('btn-limpar-firebase-config').addEventListener('click', () => {
      localStorage.removeItem(FIREBASE_CFG_KEY);
      usuarioNuvem = null;
      atualizarStatusNuvemUI(false, null);
      mostrarToast('Firebase desconectado.');
    });
    document.getElementById('btn-login-google').addEventListener('click', async () => {
      if (!firebaseAuth) return;
      try {
        const provider = new window.firebase.auth.GoogleAuthProvider();
        await firebaseAuth.signInWithPopup(provider);
      } catch (err) {
        mostrarToast(`Erro no login Google: ${err.message}`);
      }
    });
    document.getElementById('btn-login-email').addEventListener('click', async () => {
      if (!firebaseAuth) return;
      const email = document.getElementById('input-auth-email').value.trim();
      const senha = document.getElementById('input-auth-senha').value;
      try {
        await firebaseAuth.signInWithEmailAndPassword(email, senha);
      } catch (err) {
        mostrarToast(`Erro ao entrar: ${err.message}`);
      }
    });
    document.getElementById('btn-criar-conta-email').addEventListener('click', async () => {
      if (!firebaseAuth) return;
      const email = document.getElementById('input-auth-email').value.trim();
      const senha = document.getElementById('input-auth-senha').value;
      try {
        await firebaseAuth.createUserWithEmailAndPassword(email, senha);
      } catch (err) {
        mostrarToast(`Erro ao criar conta: ${err.message}`);
      }
    });
    document.getElementById('btn-forcar-sync').addEventListener('click', async () => {
      await enviarEstadoParaNuvem();
      mostrarToast('☁️ Dados locais enviados para a nuvem!');
    });
    document.getElementById('btn-logout-nuvem').addEventListener('click', async () => {
      if (firebaseAuth) await firebaseAuth.signOut();
    });

    document.querySelectorAll('.modal-overlay').forEach((overlay) => {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) overlay.hidden = true;
      });
    });
  }

  // Inicialização
  registrarEventos();
  renderizarTudo();
  atualizarPomodoroDisplay();
  inicializarFirebaseSeConfigurado();
  setInterval(atualizarWidgetAulaAtual, 30000);

  if (location.protocol.startsWith('http')) {
    const manifestLink = document.createElement('link');
    manifestLink.rel = 'manifest';
    manifestLink.href = 'manifest.json';
    document.head.appendChild(manifestLink);

    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./service-worker.js').catch(() => {});
      });
    }
  }
})();
