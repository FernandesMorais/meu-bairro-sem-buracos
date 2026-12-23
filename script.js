const SUPABASE_URL = "https://lbknwfogerfqaeulgtco.supabase.co";
const SUPABASE_KEY = "sb_publishable_eNxf2gIQ8g3IHlU3HDLHFw_smHdZV7U";


const clienteSupabase = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

const formulario = document.getElementById("formOcorrencia");

formulario.addEventListener("submit", async function(event) {
    event.preventDefault();

    const endereco = document.getElementById("endereco").value;
    const descricao = document.getElementById("descricao").value;
    const foto = document.getElementById("foto").files[0];

    if (!foto) {
        alert("Selecione uma foto do buraco.");
        return;
    }

    try {
        // Enviar foto para o Supabase
        const nomeArquivo = Date.now() + "-" + foto.name.replace(/[^a-zA-Z0-9._-]/g, "_");

        const { error: erroFoto } = await clienteSupabase.storage
            .from("fotos-buracos")
            .upload(nomeArquivo, foto);

        if (erroFoto) {
            throw erroFoto;
        }

        // Gerar endereço público da foto
        const { data } = clienteSupabase.storage
            .from("fotos-buracos")
            .getPublicUrl(nomeArquivo);

        const fotoUrl = data.publicUrl;

        // Salvar ocorrência no banco
        const { error: erroBanco } = await clienteSupabase
            .from("ocorrencias")
            .insert([
                {
                    endereco: endereco,
                    descricao: descricao,
                    foto_url: fotoUrl
                }
            ]);

        if (erroBanco) {
            throw erroBanco;
        }

        alert("Ocorrência cadastrada com sucesso!");

        formulario.reset();

    } catch (erro) {
        console.error("Erro:", erro);
        alert("Não foi possível cadastrar a ocorrência. Verifique o console.");
    }
});

async function carregarOcorrencias() {
    const lista = document.getElementById("listaOcorrencias");

    const { data, error } = await clienteSupabase
        .from("ocorrencias")
        .select("*")
        .order("created_at", { ascending: false });

    if (error) {
        lista.innerHTML = "Erro ao carregar ocorrências.";
        console.error(error);
        return;
    }

    if (data.length === 0) {
        lista.innerHTML = "Nenhuma ocorrência cadastrada.";
        return;
    }

    lista.innerHTML = data.map(ocorrencia => `
        <div class="card-ocorrencia">
            <h3>${ocorrencia.endereco}</h3>
            <p><strong>Data:</strong> ${new Date(ocorrencia.created_at).toLocaleDateString("pt-BR")}</p>
            <p>${ocorrencia.descricao}</p>
            <img src="${ocorrencia.foto_url}" alt="Foto do buraco" width="250">
        </div>
    `).join("");
}

carregarOcorrencias();

