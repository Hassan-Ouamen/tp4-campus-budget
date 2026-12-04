
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  FlatList,
  StyleSheet,
  StatusBar,
} from 'react-native';

type Categorie = 'Cours' | 'Transport' | 'Vie';

type Depense = {
  id: number;
  libelle: string;
  montant: number;
  categorie: Categorie;
  validee: boolean;
};

export default function App() {
  const [depenses, setDepenses] = useState<Depense[]>([
    {
      id: 1,
      libelle: 'Cahier',
      montant: 35,
      categorie: 'Cours',
      validee: true,
    },
    {
      id: 2,
      libelle: 'Transport',
      montant: 20,
      categorie: 'Transport',
      validee: false,
    },
    {
      id: 3,
      libelle: 'Livre',
      montant: 120,
      categorie: 'Cours',
      validee: true,
    },
    {
      id: 4,
      libelle: 'Café',
      montant: 15,
      categorie: 'Vie',
      validee: false,
    },
  ]);

  const [libelle, setLibelle] = useState('');
  const [montant, setMontant] = useState('');
  const [categorie, setCategorie] = useState<Categorie>('Cours');
  const [erreur, setErreur] = useState('');

  const [prochainId, setProchainId] = useState(5);
  const [depenseEnEdition, setDepenseEnEdition] =
    useState<number | null>(null);

  const [filtre, setFiltre] = useState<'Toutes' | 'En attente'>('Toutes');

  // Statistiques
  const budget = 200;

  const total = depenses.reduce(
    (somme, depense) => somme + depense.montant,
    0
  );

  const totalValidee = depenses
    .filter((d) => d.validee)
    .reduce((somme, d) => somme + d.montant, 0);

  const totalAttente = depenses
    .filter((d) => !d.validee)
    .reduce((somme, d) => somme + d.montant, 0);

  const budgetRestant = budget - total;

  // Filtrage
  const depensesFiltrees =
    filtre === 'Toutes'
      ? depenses
      : depenses.filter((d) => !d.validee);

  // Ajouter ou modifier une dépense
  const ajouterDepense = () => {
    const nom = libelle.trim();
    const montantNormalise = montant.trim().replace(',', '.');
    const valeur = Number(montantNormalise);

    if (nom === '') {
      setErreur('Veuillez saisir le libellé de la dépense.');
      return;
    }

    if (
      montantNormalise === '' ||
      !Number.isFinite(valeur) ||
      valeur <= 0
    ) {
      setErreur('Veuillez saisir un montant valide supérieur à 0.');
      return;
    }

    if (!/^\d+(\.\d{1,2})?$/.test(montantNormalise)) {
      setErreur('Le montant doit contenir au maximum 2 décimales.');
      return;
    }

    if (depenseEnEdition !== null) {
      setDepenses((anciennes) =>
        anciennes.map((d) =>
          d.id === depenseEnEdition
            ? {
                ...d,
                libelle: nom,
                montant: valeur,
                categorie: categorie,
              }
            : d
        )
      );

      setDepenseEnEdition(null);
    } else {
      const nouvelleDepense: Depense = {
        id: prochainId,
        libelle: nom,
        montant: valeur,
        categorie: categorie,
        validee: false,
      };

      setDepenses((anciennes) => [...anciennes, nouvelleDepense]);
      setProchainId((id) => id + 1);
    }

    setLibelle('');
    setMontant('');
    setCategorie('Cours');
    setErreur('');
  };

  // Préparer la modification
  const modifierDepense = (depense: Depense) => {
    setLibelle(depense.libelle);
    setMontant(String(depense.montant));
    setCategorie(depense.categorie);
    setDepenseEnEdition(depense.id);
    setErreur('');
  };

  // Annuler la modification
  const annulerModification = () => {
    setLibelle('');
    setMontant('');
    setCategorie('Cours');
    setDepenseEnEdition(null);
    setErreur('');
  };

  // Changer le statut
  const changerStatut = (id: number) => {
    setDepenses((anciennes) =>
      anciennes.map((d) =>
        d.id === id ? { ...d, validee: !d.validee } : d
      )
    );
  };

  // Supprimer une dépense
  const supprimerDepense = (id: number) => {
    setDepenses((anciennes) => anciennes.filter((d) => d.id !== id));

    if (depenseEnEdition === id) {
      annulerModification();
    }
  };

  // Affichage d'une dépense
  const afficherDepense = ({ item }: { item: Depense }) => (
    <View style={styles.carte}>
      <View style={styles.ligne}>
        <Text style={styles.nomDepense}>{item.libelle}</Text>
        <Text style={styles.prix}>{item.montant.toFixed(2)} MAD</Text>
      </View>

      <Text style={styles.categorie}>
        Catégorie : {item.categorie}
      </Text>

      <Text
        style={[
          styles.statut,
          item.validee ? styles.validee : styles.attente,
        ]}
      >
        {item.validee ? 'Validée' : 'En attente'}
      </Text>

      <View style={styles.actions}>
        <Pressable
          style={[styles.bouton, styles.boutonModifier]}
          onPress={() => modifierDepense(item)}
        >
          <Text style={styles.texteBouton}>Modifier</Text>
        </Pressable>

        <Pressable
          style={[styles.bouton, styles.boutonStatut]}
          onPress={() => changerStatut(item.id)}
        >
          <Text style={styles.texteBouton}>
            {item.validee ? 'Mettre en attente' : 'Valider'}
          </Text>
        </Pressable>

        <Pressable
          style={[styles.bouton, styles.boutonSupprimer]}
          onPress={() => supprimerDepense(item.id)}
        >
          <Text style={styles.texteBouton}>Supprimer</Text>
        </Pressable>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <Text style={styles.titre}>CampusBudget</Text>
      <Text style={styles.sousTitre}>
        Suivi des dépenses étudiantes
      </Text>

      {/* Statistiques */}
      <View style={styles.statistiques}>
        <Text style={styles.titreSection}>Mon budget : {budget} MAD</Text>

        <Text style={styles.stat}>
          Nombre de dépenses : {depenses.length}
        </Text>

        <Text style={styles.stat}>
          Total dépensé : {total.toFixed(2)} MAD
        </Text>

        <Text style={styles.stat}>
          Dépenses validées : {totalValidee.toFixed(2)} MAD
        </Text>

        <Text style={styles.stat}>
          En attente : {totalAttente.toFixed(2)} MAD
        </Text>

        <Text
          style={[
            styles.stat,
            budgetRestant < 0 ? styles.depassement : styles.restant,
          ]}
        >
          {budgetRestant >= 0
            ? `Budget restant : ${budgetRestant.toFixed(2)} MAD`
            : `Budget dépassé de ${Math.abs(budgetRestant).toFixed(2)} MAD`}
        </Text>
      </View>

      {/* Formulaire */}
      <View style={styles.formulaire}>
        <Text style={styles.titreSection}>
          {depenseEnEdition !== null
            ? 'Modifier une dépense'
            : 'Ajouter une dépense'}
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Libellé de la dépense"
          value={libelle}
          onChangeText={setLibelle}
        />

        <TextInput
          style={styles.input}
          placeholder="Montant en MAD"
          value={montant}
          onChangeText={setMontant}
          keyboardType="decimal-pad"
        />

        <Text style={styles.label}>Catégorie :</Text>

        <View style={styles.categories}>
          {(['Cours', 'Transport', 'Vie'] as Categorie[]).map((cat) => (
            <Pressable
              key={cat}
              style={[
                styles.boutonCategorie,
                categorie === cat && styles.categorieActive,
              ]}
              onPress={() => setCategorie(cat)}
            >
              <Text
                style={[
                  styles.texteCategorie,
                  categorie === cat && styles.texteCategorieActive,
                ]}
              >
                {cat}
              </Text>
            </Pressable>
          ))}
        </View>

        {erreur !== '' && (
          <Text style={styles.erreur}>{erreur}</Text>
        )}

        <Pressable
          style={styles.boutonPrincipal}
          onPress={ajouterDepense}
        >
          <Text style={styles.textePrincipal}>
            {depenseEnEdition !== null
              ? 'Enregistrer'
              : 'Ajouter la dépense'}
          </Text>
        </Pressable>

        {depenseEnEdition !== null && (
          <Pressable
            style={styles.boutonAnnuler}
            onPress={annulerModification}
          >
            <Text style={styles.texteAnnuler}>Annuler</Text>
          </Pressable>
        )}
      </View>

      {/* Liste et filtres */}
      <Text style={styles.titreSection}>Liste des dépenses</Text>

      <View style={styles.filtres}>
        <Pressable
          style={[
            styles.boutonFiltre,
            filtre === 'Toutes' && styles.filtreActif,
          ]}
          onPress={() => setFiltre('Toutes')}
        >
          <Text
            style={[
              styles.texteFiltre,
              filtre === 'Toutes' && styles.texteFiltreActif,
            ]}
          >
            Toutes
          </Text>
        </Pressable>

        <Pressable
          style={[
            styles.boutonFiltre,
            filtre === 'En attente' && styles.filtreActif,
          ]}
          onPress={() => setFiltre('En attente')}
        >
          <Text
            style={[
              styles.texteFiltre,
              filtre === 'En attente' && styles.texteFiltreActif,
            ]}
          >
            En attente
          </Text>
        </Pressable>
      </View>

      <FlatList
        data={depensesFiltrees}
        keyExtractor={(item) => item.id.toString()}
        renderItem={afficherDepense}
        ListEmptyComponent={
          <Text style={styles.messageVide}>
            {filtre === 'En attente'
              ? 'Aucune dépense en attente.'
              : 'Aucune dépense disponible.'}
          </Text>
        }
        contentContainerStyle={styles.liste}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
    padding: 18,
    paddingTop: 45,
  },

  titre: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1e3a8a',
    textAlign: 'center',
  },

  sousTitre: {
    textAlign: 'center',
    color: '#6b7280',
    marginBottom: 18,
  },

  statistiques: {
    backgroundColor: '#ffffff',
    padding: 15,
    borderRadius: 12,
    marginBottom: 18,
  },

  titreSection: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 10,
  },

  stat: {
    fontSize: 14,
    marginVertical: 3,
    color: '#374151',
  },

  restant: {
    color: '#15803d',
    fontWeight: 'bold',
  },

  depassement: {
    color: '#dc2626',
    fontWeight: 'bold',
  },

  formulaire: {
    backgroundColor: '#ffffff',
    padding: 15,
    borderRadius: 12,
    marginBottom: 18,
  },

  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 11,
    marginBottom: 10,
    backgroundColor: '#ffffff',
  },

  label: {
    fontWeight: '600',
    marginBottom: 8,
    color: '#374151',
  },

  categories: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },

  boutonCategorie: {
    flex: 1,
    padding: 10,
    borderRadius: 8,
    backgroundColor: '#e5e7eb',
    alignItems: 'center',
  },

  categorieActive: {
    backgroundColor: '#2563eb',
  },

  texteCategorie: {
    color: '#374151',
    fontWeight: '600',
  },

  texteCategorieActive: {
    color: '#ffffff',
  },

  erreur: {
    color: '#dc2626',
    marginBottom: 10,
    fontSize: 13,
  },

  boutonPrincipal: {
    backgroundColor: '#2563eb',
    padding: 13,
    borderRadius: 8,
    alignItems: 'center',
  },

  textePrincipal: {
    color: '#ffffff',
    fontWeight: 'bold',
  },

  boutonAnnuler: {
    padding: 10,
    alignItems: 'center',
    marginTop: 5,
  },

  texteAnnuler: {
    color: '#dc2626',
    fontWeight: '600',
  },

  filtres: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },

  boutonFiltre: {
    paddingVertical: 9,
    paddingHorizontal: 18,
    borderRadius: 8,
    backgroundColor: '#e5e7eb',
  },

  filtreActif: {
    backgroundColor: '#2563eb',
  },

  texteFiltre: {
    color: '#374151',
    fontWeight: '600',
  },

  texteFiltreActif: {
    color: '#ffffff',
  },

  liste: {
    paddingBottom: 30,
  },

  carte: {
    backgroundColor: '#ffffff',
    padding: 14,
    borderRadius: 10,
    marginBottom: 10,
  },

  ligne: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  nomDepense: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111827',
    flex: 1,
  },

  prix: {
    fontWeight: 'bold',
    color: '#1e40af',
  },

  categorie: {
    color: '#6b7280',
    marginTop: 5,
  },

  statut: {
    marginTop: 7,
    fontWeight: 'bold',
  },

  validee: {
    color: '#15803d',
  },

  attente: {
    color: '#d97706',
  },

  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    marginTop: 12,
  },

  bouton: {
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 6,
  },

  boutonModifier: {
    backgroundColor: '#dbeafe',
  },

  boutonStatut: {
    backgroundColor: '#dcfce7',
  },

  boutonSupprimer: {
    backgroundColor: '#fee2e2',
  },

  texteBouton: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1f2937',
  },

  messageVide: {
    textAlign: 'center',
    color: '#6b7280',
    padding: 20,
  },
});
