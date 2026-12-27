// nome|tipo|elemento|alcance(m)|raio(m)  — T teleporte, P projétil, E explosão, B raio/linha, C cone, S em volta de si, H no alvo, Z área que permanece
export const NIVEIS = [
["Truques","Raio de Fogo|P|f|36|1.5;Rajada Mística|B|o|36;Raio de Gelo|B|g|18;Toque Chocante|H|r|1.5;Chama Sagrada|E|s|18|1.5;Espirro Ácido|P|a|18|1.5;Rajada de Veneno|P|v|3|1.5;Toque Arrepiante|H|n|36;Zombaria Viciosa|H|p|18;Luz|H|s|1.5;Orientação|H|s|1.5;Estabilizar|H|c|1.5;Prestidigitação|H|o|3;Chicote de Espinhos|B|z|9;Produzir Chama|P|f|9|1.5"],
["1º nível","Mísseis Mágicos|P|o|36|1.5;Mãos Flamejantes|C|f|4.5;Onda Trovejante|S|t|0|4.5;Curar Ferimentos|H|c|1.5;Palavra Curativa|H|c|18;Bênção|H|s|9;Escudo Arcano|S|o|0|1.5;Armadura Arcana|H|o|1.5;Sono|E|p|27|6;Névoa Obscurecente|Z|m|36|6;Enfeitiçar Pessoa|H|p|9;Raio Guiador|B|s|36;Orbe Cromático|P|g|27|1.5;Repreensão Infernal|E|f|18|1.5;Constrição|Z|z|27|3;Fogo das Fadas|E|p|18|3;Graxa|Z|a|18|3;Heroísmo|H|s|1.5;Marca do Caçador|H|z|27;Bruxaria|B|r|9;Faca de Gelo|P|g|18|1.5;Infligir Ferimentos|H|n|1.5;Santuário|H|s|9;Borrifo Colorido|C|p|4.5"],
["2º nível","Passo Nebuloso|T|m|9;Raio Ardente|B|f|36;Despedaçar|E|t|18|3;Teia|Z|m|18|3;Invisibilidade|H|m|1.5;Imobilizar Pessoa|H|p|18;Esfera Flamejante|Z|f|18|1.5;Raio Lunar|Z|s|36|1.5;Escuridão|Z|n|18|4.5;Silêncio|Z|m|36|6;Flecha Ácida|P|a|27|1.5;Sopro do Dragão|C|f|4.5;Restauração Menor|H|c|1.5;Arma Espiritual|H|o|18;Nuvem de Adagas|Z|o|18|1.5;Lufada de Vento|B|m|18;Levitação|H|o|18;Crescer Espinhos|Z|z|45|6"],
["3º nível","Bola de Fogo|P|f|45|6;Relâmpago|B|r|30;Contramágica|H|o|18;Dissipar Magia|H|o|36;Velocidade|H|r|9;Lentidão|E|p|36|6;Padrão Hipnótico|E|p|36|4.5;Espíritos Guardiões|S|s|0|4.5;Revivificar|H|c|1.5;Palavra Curativa em Massa|H|c|18;Voo|H|m|1.5;Nevasca|Z|g|45|12;Nuvem Fétida|Z|v|27|6;Medo|C|p|9;Animar Mortos|E|n|3|1.5;Toque Vampírico|H|n|1.5;Invocar Relâmpagos|E|r|36|1.5"],
["4º nível","Porta Dimensional|T|o|150;Muralha de Fogo|Z|f|36|3;Tempestade de Gelo|E|g|90|6;Malogro|H|n|9;Banimento|H|o|18;Metamorfose|H|z|18;Invisibilidade Maior|H|m|1.5;Confusão|E|p|27|3;Tentáculos Negros|Z|n|27|3;Proteção contra a Morte|H|s|1.5"],
["5º nível","Cone de Frio|C|g|18;Nuvem Mortal|Z|v|36|6;Coluna de Chamas|E|f|18|3;Curar Ferimentos em Massa|H|c|18|9;Teletransporte por Círculo|T|o|999;Muralha de Energia|Z|o|36|3;Praga de Insetos|Z|z|90|6;Reviver os Mortos|H|s|1.5;Imobilizar Monstro|H|p|27"],
["6º a 9º nível","Corrente de Relâmpagos|B|r|45;Desintegrar|B|z|18;Raio Solar|B|s|18;Cura Completa|H|c|18;Teletransporte|T|o|999;Dedo da Morte|B|n|18;Bola de Fogo Controlável|P|f|45|6;Explosão Solar|E|s|45|18;Chuva de Meteoros|E|f|999|12;Parar o Tempo|S|o|0|9;Palavra de Poder Matar|H|n|18;Desejo|S|s|0|9"]
].map(([nivel, l]) => [nivel, l.split(";").map(x => { const [nome,tipo,el,m,raio=1.5] = x.split("|"); return { nome, tipo, el, m:+m, raio:+raio }; })]);
const ler = l => l.map(([nivel, t]) => [nivel, t.split(";").map(x => { const [nome,tipo,el,m,raio=1.5] = x.split("|"); return { nome, tipo, el, m:+m, raio:+raio }; })]);
export const ARMAS = ler([
["Corte","Espada longa|G|w|1.5;Espada curta|G|w|1.5;Montante|G|w|1.5;Cimitarra|G|w|1.5;Machado de batalha|G|w|1.5;Machado grande|G|w|1.5;Machadinha|G|w|1.5;Alabarda|G|w|3;Glaive|G|w|3;Chicote|G|d|3"],
["Estocada","Adaga|F|w|1.5;Rapieira|F|w|1.5;Lança|F|w|1.5;Tridente|F|w|1.5;Lança longa (pique)|F|w|3"],
["Impacto","Maça|I|d|1.5;Martelo de guerra|I|d|1.5;Malho|I|d|1.5;Mangual|I|d|1.5;Clava|I|d|1.5;Bordão|I|d|1.5;Desarmado|I|d|1.5"],
["À distância","Arco curto|D|w|24;Arco longo|D|w|45;Besta leve|D|w|24;Besta pesada|D|w|30;Besta de mão|D|w|9;Funda|D|d|9;Azagaia|D|w|9;Dardo|D|w|6;Adaga arremessada|D|w|6;Machadinha arremessada|D|w|6"]
]);
export const RITUAIS = ler([
["Sangue","Capturar o Coração|H|q|9|1.5;Invólucro de Carne|H|q|36|1.5;Purgatório|Z|q|9|6;Arma Atroz|H|q|1.5|1.5;Descarnar|H|q|1.5|1.5;Fortalecimento Sensorial|S|q|0|1.5;Hemofagia|H|q|1.5|1.5;Transfusão Vital|H|q|1.5|1.5;Vomitar Pestes|Z|q|18|4.5;Armadura de Sangue|S|q|0|1.5;Corpo Adaptado|H|q|1.5|1.5;Distorcer Aparência|S|q|0|1.5;Ferver Sangue|E|q|9|1.5;Físico Aprimorado|H|q|1.5|1.5;Forma Monstruosa|S|q|0|1.5;Ódio Incontrolável|H|q|1.5|1.5;Vínculo de Sangue|H|q|1.5|1.5"],
["Morte","Âncora Temporal|H|k|9|1.5;Desacelerar|E|k|9|3;Convocar o Algoz|E|k|36|3;Tentáculos de Lodo|Z|k|18|4.5;Zerar Entropia|H|k|18|1.5;Cicatrização|H|k|1.5|1.5;Decadência|H|k|1.5|1.5;Definhar|B|k|9|1.5;Espirais da Perdição|E|k|9|1.5"],
["Conhecimento","Aprimoramento Mental|H|j|1.5|1.5;Contato Paranormal|S|j|0|1.5;Detecção de Ameaças|H|j|1.5|1.5;Enfeitiçar|H|j|9|1.5;Localização|S|j|0|9;Perturbação|H|j|9|1.5;Possessão|H|j|36|1.5;Alterar Memória|H|j|1.5|1.5;Controle Mental|H|j|18|1.5;Esconder dos Olhos|H|j|9|1.5;Ligação Telepática|H|j|1.5|1.5;Mergulho Mental|H|j|1.5|1.5;Ouvir os Sussurros|S|j|0|1.5;Terceiro Olho|S|j|0|1.5;Vidência|H|j|9|1.5;Visão da Verdade|S|j|0|1.5"],
["Energia","Amaldiçoar Tecnologia|H|e|1.5|1.5;Alterar Destino|S|e|0|1.5;Convocação Instantânea|E|e|36|1.5;Transfigurar Água|Z|e|36|6;Transfigurar Terra|Z|e|36|6;Chamas do Caos|P|e|9|1.5;Coincidência Forçada|H|e|9|1.5;Contenção Fantasmagórica|Z|e|18|3;Criar Ilusão|Z|e|18|1.5;Deflagração de Energia|S|e|0|9;Dissonância Acústica|E|e|18|6;Eletrocussão|B|e|9|1.5;Embaralhar|S|e|0|1.5;Polarização Caótica|E|e|9|1.5;Salto Fantasma|T|e|18|1.5;Sopro do Caos|C|e|9|1.5;Tela de Ruído|S|e|0|1.5;Teletransporte|T|e|36|1.5"],
["Morte avançada","Distorção Temporal|S|k|0|1.5;Eco Espiral|E|k|9|1.5;Fim Inevitável|E|k|90|6;Impacto|E|k|9|1.5;Consumir Manancial|S|k|0|1.5;Miasma|Z|k|18|6;Nuvem de Cinzas|Z|k|9|6;Paradoxo|E|k|18|6;Poeira da Podridão|Z|k|18|6;Velocidade Mortal|H|k|9|1.5"],
["Medo","Canalizar o Medo|H|h|1.5|1.5;Cinerária|Z|h|9|6;Compreensão Paranormal|H|h|9|1.5;Lâmina do Medo|G|h|1.5|1.5;Medo Tangível|S|h|0|1.5;Presença do Medo|S|h|0|9;Proteção contra Rituais|H|h|9|1.5;Conhecendo o Medo|H|h|1.5|1.5;Neutralizar Ritual|E|h|18|1.5;Rejeitar Névoa|E|h|9|6"],
]);
export const ARMAS_OP = ler([
["Armas de fogo","Pistola|R|y|9|1;Revólver|R|y|9|1;Submetralhadora|R|y|9|5;Fuzil de caça|R|y|18|1;Fuzil de assalto|R|y|18|3;Fuzil de precisão|R|y|36|1;Metralhadora|R|y|18|8;Espingarda|K|y|9|7"],
["Armas pesadas","Bazuca|X|f|18|4.5;Lança-chamas|C|f|9"],
["Corte","Faca|G|w|1.5;Machete|G|w|1.5;Machadinha|G|w|1.5;Espada|G|w|1.5;Machado|G|w|1.5;Acha|G|w|1.5;Gadanho|G|w|1.5;Katana|G|w|1.5;Montante|G|w|1.5;Moto-serra|G|y|1.5"],
["Estocada","Punhal|F|w|1.5;Lança|F|w|1.5;Florete|F|w|1.5"],
["Impacto","Coronhada|I|d|1.5;Martelo|I|d|1.5;Marreta|I|d|1.5;Bastão|I|d|1.5;Nunchaku|I|d|1.5;Corrente|I|d|1.5;Cajado|I|d|1.5"],
["Disparo","Arco|D|w|18;Arco composto|D|w|18;Besta|D|w|18;Balestra|D|w|18"]
]);
export const LISTA = [...NIVEIS, ...ARMAS, ...RITUAIS, ...ARMAS_OP].flatMap(n => n[1]);
