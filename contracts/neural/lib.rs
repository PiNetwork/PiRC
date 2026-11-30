//! PiRC-27: Pi Neural Blockchain (Stellar Soroban Rust WASM)
//! Author: KOSASIH
//! Intent-aware blockchain ledger: classifies transactions into GIFT (0 Fee),
//! PAYMENT (Normal Fee), LOAN, INVESTMENT, or DONATION (Tax Deductible),
//! records encrypted user behavioral pattern hashes, and suggests recurring
//! transfers for 1-click user confirmation ("YES").

#![no_std]
use soroban_sdk::{
    contract, contractimpl, contracttype, symbol_short, Address, BytesN, Env, Symbol, Vec,
};

#[contracttype]
#[derive(Clone)]
pub struct IntentRule {
    pub intent: Symbol,
    pub fee_bps: u32,
    pub tax_deductible: bool,
}

#[contracttype]
#[derive(Clone)]
pub struct IntentClassification {
    pub tx_hash: BytesN<32>,
    pub intent: Symbol,
    pub fee_bps: u32,
    pub tax_deductible: bool,
    pub timestamp: u64,
}

#[contracttype]
#[derive(Clone)]
pub struct EncryptedUserPattern {
    pub owner: Address,
    pub encrypted_pattern_blob: BytesN<32>,
    pub suggested_day_of_month: u32,
    pub suggested_amount_pi: i128,
    pub recipient_alias_hash: BytesN<32>,
    pub updated_at: u64,
}

#[contracttype]
pub enum NeuralKey {
    Admin,
    IntentRule(Symbol),
    TxIntent(BytesN<32>),
    UserPattern(Address),
    PendingSuggestion(Address),
}

#[contract]
pub struct NeuralBlockchainContract;

#[contractimpl]
impl NeuralBlockchainContract {
    /// Initialize Neural Intent rules: GIFT=0 fee, PAYMENT=normal fee, DONATION=tax deductible.
    pub fn initialize(env: Env, admin: Address) {
        admin.require_auth();
        assert!(
            !env.storage().instance().has(&NeuralKey::Admin),
            "already initialized"
        );
        env.storage().instance().set(&NeuralKey::Admin, &admin);

        Self::store_rule(&env, Symbol::new(&env, "GIFT"), 0, false);
        Self::store_rule(&env, Symbol::new(&env, "PAYMENT"), 20, false);
        Self::store_rule(&env, Symbol::new(&env, "LOAN"), 15, false);
        Self::store_rule(&env, Symbol::new(&env, "INVESTMENT"), 25, false);
        Self::store_rule(&env, Symbol::new(&env, "DONATION"), 10, true);
    }

    /// Classify a transaction's neural intent and auto-compute fee & tax-deductible flag.
    /// Stores encrypted pattern commitment owned strictly by the sender.
    pub fn classify_intent(
        env: Env,
        owner: Address,
        tx_hash: BytesN<32>,
        intent: Symbol,
        encrypted_pattern_blob: BytesN<32>,
        suggested_day_of_month: u32,
        suggested_amount_pi: i128,
        recipient_alias_hash: BytesN<32>,
    ) -> IntentClassification {
        owner.require_auth();
        assert!(
            suggested_day_of_month >= 1 && suggested_day_of_month <= 31,
            "day must be 1-31"
        );
        assert!(suggested_amount_pi >= 0, "amount must be non-negative");

        let rule = Self::get_rule_or_default(&env, &intent);
        let now = env.ledger().timestamp();

        let classification = IntentClassification {
            tx_hash: tx_hash.clone(),
            intent: intent.clone(),
            fee_bps: rule.fee_bps,
            tax_deductible: rule.tax_deductible,
            timestamp: now,
        };
        env.storage()
            .persistent()
            .set(&NeuralKey::TxIntent(tx_hash.clone()), &classification);

        // Update owner-only encrypted pattern memory
        let pattern = EncryptedUserPattern {
            owner: owner.clone(),
            encrypted_pattern_blob,
            suggested_day_of_month,
            suggested_amount_pi,
            recipient_alias_hash,
            updated_at: now,
        };
        env.storage()
            .persistent()
            .set(&NeuralKey::UserPattern(owner.clone()), &pattern);

        env.events().publish(
            (symbol_short!("nrl_cls"), intent),
            (owner, tx_hash, rule.fee_bps, rule.tax_deductible),
        );
        classification
    }

    /// Retrieve encrypted user pattern. Strictly requires owner signature so only owner can view.
    pub fn get_user_pattern(env: Env, owner: Address) -> Option<EncryptedUserPattern> {
        owner.require_auth();
        env.storage()
            .persistent()
            .get(&NeuralKey::UserPattern(owner))
    }

    /// Generate a recurring transaction suggestion (e.g. 10 Pi to Mom on the 1st)
    /// awaiting explicit user "YES" confirmation.
    pub fn suggest_tx(
        env: Env,
        owner: Address,
        current_day_of_month: u32,
    ) -> Option<EncryptedUserPattern> {
        owner.require_auth();
        let pattern: Option<EncryptedUserPattern> = env
            .storage()
            .persistent()
            .get(&NeuralKey::UserPattern(owner.clone()));

        if let Some(p) = pattern {
            if p.suggested_day_of_month == current_day_of_month && p.suggested_amount_pi > 0 {
                env.storage()
                    .persistent()
                    .set(&NeuralKey::PendingSuggestion(owner.clone()), &p);
                env.events().publish(
                    (symbol_short!("nrl_sug"), current_day_of_month),
                    (owner, p.suggested_amount_pi),
                );
                return Some(p);
            }
        }
        None
    }

    /// Configure fee basis points and tax-deductible rule for a canonical intent category.
    pub fn set_intent_rule(
        env: Env,
        admin: Address,
        intent: Symbol,
        fee_bps: u32,
        tax_deductible: bool,
    ) {
        admin.require_auth();
        let stored_admin: Address = env
            .storage()
            .instance()
            .get(&NeuralKey::Admin)
            .expect("not initialized");
        assert!(admin == stored_admin, "only admin may update intent rules");
        assert!(fee_bps <= 1_000, "fee cannot exceed 10%");

        Self::store_rule(&env, intent.clone(), fee_bps, tax_deductible);
        env.events()
            .publish((symbol_short!("nrl_rul"), intent), (fee_bps, tax_deductible));
    }

    pub fn get_supported_intents(env: Env) -> Vec<Symbol> {
        let mut list = Vec::new(&env);
        list.push_back(Symbol::new(&env, "GIFT"));
        list.push_back(Symbol::new(&env, "PAYMENT"));
        list.push_back(Symbol::new(&env, "LOAN"));
        list.push_back(Symbol::new(&env, "INVESTMENT"));
        list.push_back(Symbol::new(&env, "DONATION"));
        list
    }

    fn store_rule(env: &Env, intent: Symbol, fee_bps: u32, tax_deductible: bool) {
        let rule = IntentRule {
            intent: intent.clone(),
            fee_bps,
            tax_deductible,
        };
        env.storage()
            .persistent()
            .set(&NeuralKey::IntentRule(intent), &rule);
    }

    fn get_rule_or_default(env: &Env, intent: &Symbol) -> IntentRule {
        if let Some(rule) = env
            .storage()
            .persistent()
            .get::<NeuralKey, IntentRule>(&NeuralKey::IntentRule(intent.clone()))
        {
            return rule;
        }
        if *intent == Symbol::new(env, "GIFT") {
            IntentRule {
                intent: intent.clone(),
                fee_bps: 0,
                tax_deductible: false,
            }
        } else if *intent == Symbol::new(env, "DONATION") {
            IntentRule {
                intent: intent.clone(),
                fee_bps: 10,
                tax_deductible: true,
            }
        } else {
            IntentRule {
                intent: intent.clone(),
                fee_bps: 20,
                tax_deductible: false,
            }
        }
    }
}
