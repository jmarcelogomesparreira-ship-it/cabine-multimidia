# Cabine

Simulador de telas personalizadas para central multimídia de carro. Serve para mostrar ao cliente como a central dele pode ficar antes de instalar qualquer coisa.

A tela aparece dentro do desenho de uma multimídia no painel do carro, com botões de ligar, início, voltar e volume que funcionam.

## Os cinco visuais

- **Neon**: carro desenhado só em traços de luz, em 2D e leve. A linha liga a peça ao prazo de troca. É o primeiro que abre.
- **Garagem 3D**: o carro no estúdio, com as peças marcadas nele. O botão Raio-X mostra motor, bomba injetora, bateria e filtro por dentro.
- **Modão**: caminhonete antiga na estrada de terra, painel de madeira com relógios de ponteiro.
- **Quebrada**: rebaixado com neon no pé do morro, com velocímetro nas lentes do óculos.
- **Paredão**: parede de som com cones que batem no ritmo de verdade, equalizador e tensão da bateria.

## O que já funciona

- Controle de trocas por km e por data, com previsão pelo ritmo de uso.
- Abastecimento: quanto pagou, quanto rodou, média, custo por km e autonomia.
- Avisos na tela e em voz alta, com um jeito de falar em cada visual.
- Cor, carro, rodas, neon, nome e placa editáveis. Tudo fica salvo no aparelho.
- Toca uma música escolhida no aparelho.

## Como abrir

Abra o `index.html` no navegador. Precisa de internet, porque o 3D (three.js) e as fontes vêm da rede.
Também dá para rodar `node servidor.cjs` e abrir http://localhost:5196.

## O que é simulação

Os carros, nomes, preços e prazos são exemplos. Confirme os prazos no manual do veículo.
Velocidade, temperatura, porta e bateria são simuladas: num carro real esses dados dependem de um módulo CANbus ou OBD.
Para virar a tela inicial de uma central Android, falta empacotar como aplicativo (launcher).

Ao publicar mudanças, aumente o número `?v=` dos arquivos no index.html, para o navegador não misturar versão velha com nova.
