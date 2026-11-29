<?php class ServiceController { public function store(Request $r) { $r->validate([
            'user_id' => 'nullable|integer',]); } }