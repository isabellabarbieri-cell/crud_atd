const API_URL = "http://127.0.0.1:5000/itens";

document.addEventListener("DOMContentLoaded", () => {
    carregarItens();

    document.getElementById("form-cadastro")
        .addEventListener("submit", cadastrarItem);

    document.getElementById("tabela-itens")
        .addEventListener("click", (evento) => {

            const botao = evento.target.closest("button");

            if (!botao) return;

            const id = botao.dataset.id;

            if (botao.classList.contains("btn-excluir")) {
                deletarItem(id);
            }

            if (botao.classList.contains("btn-devolver")) {
                devolverItem(id);
            }
        });
});


async function carregarItens() {
    try {
        const resposta = await fetch(API_URL);
        const itens = await resposta.json();

        const tabela = document.getElementById("tabela-itens");
        tabela.innerHTML = "";

        itens.forEach(item => {
            const tr = document.createElement("tr");

            const botaoAcao = item.status === "Disponivel"
                ? `<button type="button" class="btn-devolver" data-id="${item.id}">Devolver</button>`
                : `<span>Retirado por: <b>${item.retirado_por}</b></span>`;

            tr.innerHTML = `
                <td>${item.id}</td>
                <td>${item.titulo}</td>
                <td>${item.descricao || "-"}</td>
                <td>${item.local_encontrado}</td>
                <td>${item.data_encontro}</td>
                <td>${item.status}</td>
                <td>
                    ${botaoAcao}
                    <button type="button" class="btn-excluir"
                    data-id="${item.id}" style="background:#b91c1c;">
                    Excluir</button>
                </td>
            `;

            tabela.appendChild(tr);
        });

    } catch (erro) {
        console.error("Erro ao conectar com a API Python:", erro);
    }
}


async function cadastrarItem(evento) {
    evento.preventDefault();

    const novoItem = {
        titulo: document.getElementById("titulo").value,
        descricao: document.getElementById("descricao").value,
        local_encontrado: document.getElementById("local_encontrado").value,
        data_encontro: document.getElementById("data_encontro").value
    };

    const resposta = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(novoItem)
    });

    if (resposta.ok) {
        document.getElementById("form-cadastro").reset();
        carregarItens();
    } else {
        const erro = await resposta.json();
        alert("Erro ao cadastrar: " + erro.erro);
    }
}


async function devolverItem(id) {
    const nomePessoa = prompt("Digite o nome de quem está retirando o item:");

    if (!nomePessoa) return;

    const resposta = await fetch(`${API_URL}/${id}/devolver`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ retirado_por: nomePessoa })
    });

    if (resposta.ok) {
        carregarItens();
    } else {
        alert("Erro ao registrar devolução.");
    }
}


async function deletarItem(id) {
    console.log("Botão excluir clicado. ID:", id);

    if (!confirm("Deseja excluir este item?")) return;

    try {
        const resposta = await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        console.log("Resposta do Python:", resposta.status);

        const dados = await resposta.json();
        console.log(dados);

        if (resposta.ok) {
            alert("Item excluído!");
            carregarItens();
        } else {
            alert("Erro: " + dados.erro);
        }

    } catch (erro) {
        console.error("Erro ao excluir:", erro);
    }
}